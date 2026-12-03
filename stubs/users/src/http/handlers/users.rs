use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::pagination::Paginator;
use laravel::prelude::*;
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

#[derive(Clone, Copy, Deserialize, Serialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum UserRole {
    Admin,
    Member,
}

#[laravel::query]
#[derive(Clone, Serialize)]
pub struct UserFilters {
    #[validate(max_length(100))]
    search: Option<String>,
    role: Option<UserRole>,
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
    #[serde(default)]
    pub is_admin: bool,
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
    pub is_admin: bool,
}

/// A user in the table, with their role.
#[derive(Serialize)]
struct UserRow {
    #[serde(flatten)]
    user: User,
    roles: [&'static str; 1],
}

/// Everything a user may do, for their page.
#[derive(Serialize)]
struct UserAccess {
    roles: [&'static str; 1],
    permissions: &'static [&'static str],
}

pub async fn index(
    Authenticated(current): Authenticated<User>,
    Query(filters): Query<UserFilters>,
) -> laravel::Result<Page> {
    current.authorize(UserPolicy::view_any, ()).await?;

    let query = filters.clone();

    Ok(inertia::render(
        "Users/Index",
        props! {
            filters,
            roles => ["admin", "member"],
            users => inertia::defer(async move || user_rows(&query).await),
        },
    ))
}

pub async fn create(Authenticated(current): Authenticated<User>) -> laravel::Result<Page> {
    current.authorize(UserPolicy::create, ()).await?;

    Ok(inertia::render("Users/Create", ()))
}

pub async fn store(Valid(input): Valid<NewUser>) -> laravel::Result<Redirect> {
    let user = create!(User { ..&input }).await?;

    inertia::flash("toast", "User created.")?;

    Ok(redirect!(show, &user))
}

pub async fn show(Authenticated(current): Authenticated<User>, user: User) -> laravel::Result<Page> {
    current.authorize(UserPolicy::view, &user).await?;

    let can_update = current.can(UserPolicy::update, &user).await?;
    let can_delete = current.can(UserPolicy::delete, &user).await?;
    let (role, permissions) = (user.role(), user.permissions());

    Ok(inertia::render(
        "Users/Show",
        props! {
            user,
            canUpdate => can_update,
            canDelete => can_delete,
            access => inertia::defer(async move || {
                Ok::<_, laravel::Error>(UserAccess { roles: [role], permissions })
            }),
        },
    ))
}

pub async fn edit(Authenticated(current): Authenticated<User>, user: User) -> laravel::Result<Page> {
    current.authorize(UserPolicy::update, &user).await?;

    Ok(inertia::render("Users/Edit", props! { user }))
}

pub async fn update(
    Authenticated(current): Authenticated<User>,
    auth: Auth<User>,
    mut user: User,
    Valid(input): Valid<EditUser>,
) -> laravel::Result<Redirect> {
    let editing_self = current.id == user.id;

    update!(user { ..&input }).await?;

    // Keeping their own access stops admins from locking themselves out of user management.
    if !editing_self {
        update!(user {
            is_admin: input.is_admin
        })
        .await?;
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

    if let Some(role) = filters.role {
        users = users.filter(User::is_admin.eq(matches!(role, UserRole::Admin)));
    }

    users = match filters.sort {
        Some(sort) => users.order_by(filters.direction.order(sort.column())),
        None => users.order_by(User::created_at.desc()),
    };

    Ok(users
        .order_by(User::id.desc())
        .paginate(filters.per_page)
        .await?
        .with_query_string()
        .map(|user| UserRow {
            roles: [user.role()],
            user,
        }))
}
