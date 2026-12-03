use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::pagination::Paginator;
use laravel::prelude::*;
use laravel_permission::{HasRoles, Role};
use serde::{Deserialize, Serialize};

use crate::http::sorting::SortDirection;
use crate::models::{User, UserPolicy};

#[derive(Clone, Copy, Deserialize, Serialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum UserSort {
    Name,
    Email,
    CreatedAt,
}

impl UserSort {
    fn column(self) -> &'static str {
        match self {
            Self::Name => "name",
            Self::Email => "email",
            Self::CreatedAt => "created_at",
        }
    }
}

#[laravel::query]
#[derive(Clone, Serialize)]
pub struct UserFilters {
    #[validate(max_length(100))]
    search: Option<String>,
    #[validate(max_length(255))]
    role: Option<String>,
    sort: Option<UserSort>,
    #[default]
    direction: SortDirection,
    #[default = 10]
    #[validate(min_value(5), max_value(100))]
    per_page: u64,
}

#[laravel::input(fills = User)]
#[validate(authorize(UserPolicy::create))]
pub struct NewUser {
    #[validate(required, max_length(255))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(255), unique(User::email))]
    pub email: String,
    #[validate(required, password, confirmed)]
    pub password: Password,
    #[fill(skip)]
    #[serde(default)]
    #[validate(bail, max_items(50), distinct, each(exists(Role::name)))]
    pub roles: Vec<String>,
}

#[laravel::input(fills = User)]
#[validate(authorize(UserPolicy::update, route("user")))]
pub struct EditUser {
    #[validate(required, max_length(255))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(255), unique(User::email, ignore = route("user")))]
    pub email: String,
    #[fill(skip)]
    #[validate(password, confirmed)]
    pub password: Option<Password>,
    #[fill(skip)]
    #[serde(default)]
    #[validate(bail, max_items(50), distinct, each(exists(Role::name)))]
    pub roles: Vec<String>,
}

/// A user in the table, with the names of their roles.
#[derive(Serialize)]
struct UserRow {
    #[serde(flatten)]
    user: User,
    roles: Vec<String>,
}

/// Everything a user was granted, for their page.
#[derive(Serialize)]
struct UserAccess {
    roles: Vec<String>,
    permissions: Vec<String>,
}

pub async fn index(
    Authenticated(current): Authenticated<User>,
    Query(filters): Query<UserFilters>,
) -> laravel::Result<Page> {
    current.authorize(UserPolicy::view_any, ()).await?;

    let query = filters.clone();

    Ok(inertia::render(
        "users/Index",
        props! {
            filters,
            roles => role_names().await?,
            users => inertia::defer(async move || user_rows(&query).await),
        },
    ))
}

pub async fn create(Authenticated(current): Authenticated<User>) -> laravel::Result<Page> {
    current.authorize(UserPolicy::create, ()).await?;

    Ok(inertia::render("users/Create", props! { roles => role_names().await? }))
}

pub async fn store(Valid(input): Valid<NewUser>) -> laravel::Result<Redirect> {
    let user = create!(User { ..&input }).await?;

    user.sync_roles(&input.roles).await?;

    inertia::flash("toast", "User created.")?;

    Ok(redirect!(show, &user))
}

pub async fn show(Authenticated(current): Authenticated<User>, user: User) -> laravel::Result<Page> {
    current.authorize(UserPolicy::view, &user).await?;

    let can_update = current.can(UserPolicy::update, &user).await?;
    let can_delete = current.can(UserPolicy::delete, &user).await?;
    let target = user.clone();

    Ok(inertia::render(
        "users/Show",
        props! {
            user,
            canUpdate => can_update,
            canDelete => can_delete,
            access => inertia::defer(async move || access_of(&target).await),
        },
    ))
}

pub async fn edit(Authenticated(current): Authenticated<User>, user: User) -> laravel::Result<Page> {
    current.authorize(UserPolicy::update, &user).await?;

    let assigned = user.role_names().await?;

    Ok(inertia::render(
        "users/Edit",
        props! { user, assigned, roles => role_names().await? },
    ))
}

pub async fn update(
    Authenticated(current): Authenticated<User>,
    auth: Auth<User>,
    mut user: User,
    Valid(input): Valid<EditUser>,
) -> laravel::Result<Redirect> {
    let editing_self = current.id == user.id;

    update!(user { ..&input }).await?;

    // Keeping their own roles stops admins from locking themselves out of user management.
    if !editing_self {
        user.sync_roles(&input.roles).await?;
    }

    if let Some(password) = &input.password {
        // Writing the hash directly would also end the admin's own session, unlike update_password.
        if editing_self {
            auth.update_password(password).await?;
        } else {
            update!(user { password: password }).await?;
        }
    }

    inertia::flash("toast", "User updated.")?;

    Ok(redirect!(show, &user))
}

pub async fn destroy(Authenticated(current): Authenticated<User>, user: User) -> laravel::Result<Redirect> {
    current.authorize(UserPolicy::delete, &user).await?;

    user.delete().await?;

    inertia::flash("toast", "User deleted.")?;

    Ok(redirect!(index))
}

async fn user_rows(filters: &UserFilters) -> laravel::Result<Paginator<UserRow>> {
    let mut users = User::query();

    if let Some(search) = &filters.search {
        users = users.filter(User::name.contains(search) | User::email.contains(search));
    }

    if let Some(role) = &filters.role {
        users = users.filter(User::with_role(role));
    }

    users = match filters.sort {
        Some(sort) => users.order_by(filters.direction.order(sort.column())),
        None => users.order_by(User::created_at.desc()),
    };

    let users = users
        .order_by(User::id.desc())
        .paginate(filters.per_page)
        .await?
        .with_query_string();

    let mut roles = User::role_names_of(users.items()).await?;

    Ok(users.map(|user| UserRow {
        roles: roles.remove(&user.id).unwrap_or_default(),
        user,
    }))
}

async fn access_of(user: &User) -> laravel::Result<UserAccess> {
    let grants = user.grants().await?;

    Ok(UserAccess {
        roles: grants.roles.into_iter().collect(),
        permissions: grants.permissions.into_iter().collect(),
    })
}

async fn role_names() -> laravel::Result<Vec<String>> {
    Role::query().order_by(Role::name).pluck(Role::name).await
}
