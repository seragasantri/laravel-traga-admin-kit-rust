use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::pagination::Paginator;
use laravel::prelude::*;
use laravel_permission::{Permission, Role};
use serde::{Deserialize, Serialize};

use crate::http::sorting::SortDirection;
use crate::models::{ADMIN_ROLE, RolePolicy, User};

#[derive(Clone, Copy, Deserialize, Serialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum RoleSort {
    Name,
    CreatedAt,
}

impl RoleSort {
    fn column(self) -> &'static str {
        match self {
            Self::Name => "name",
            Self::CreatedAt => "created_at",
        }
    }
}

#[laravel::query]
#[derive(Clone, Serialize)]
pub struct RoleFilters {
    #[validate(max_length(100))]
    search: Option<String>,
    sort: Option<RoleSort>,
    #[default]
    direction: SortDirection,
    #[default = 10]
    #[validate(min_value(5), max_value(100))]
    per_page: u64,
}

#[laravel::input(fills = Role)]
#[validate(authorize(RolePolicy::create))]
pub struct NewRole {
    #[validate(required, max_length(255), unique(Role::name))]
    pub name: String,
    #[fill(skip)]
    #[serde(default)]
    #[validate(bail, max_items(500), distinct, each(exists(Permission::name)))]
    pub permissions: Vec<String>,
}

#[laravel::input(fills = Role)]
#[validate(authorize(RolePolicy::update, route("role")))]
pub struct EditRole {
    #[validate(required, max_length(255), unique(Role::name, ignore = route("role")))]
    pub name: String,
    #[fill(skip)]
    #[serde(default)]
    #[validate(bail, max_items(500), distinct, each(exists(Permission::name)))]
    pub permissions: Vec<String>,
}

/// A role in the table. Protected roles can't be changed or deleted.
#[derive(Serialize)]
struct RoleRow {
    #[serde(flatten)]
    role: Role,
    protected: bool,
}

pub async fn index(
    Authenticated(current): Authenticated<User>,
    Query(filters): Query<RoleFilters>,
) -> laravel::Result<Page> {
    current.authorize(RolePolicy::view_any, ()).await?;

    let query = filters.clone();

    Ok(inertia::render(
        "roles/Index",
        props! {
            filters,
            roles => inertia::defer(async move || role_rows(&query).await),
        },
    ))
}

pub async fn create(Authenticated(current): Authenticated<User>) -> laravel::Result<Page> {
    current.authorize(RolePolicy::create, ()).await?;

    Ok(inertia::render(
        "roles/Create",
        props! { permissions => permission_names().await? },
    ))
}

pub async fn store(Valid(input): Valid<NewRole>) -> laravel::Result<Redirect> {
    let role = create!(Role { ..&input }).await?;

    role.sync_permissions(&input.permissions).await?;

    inertia::flash("toast", "Role created.")?;

    Ok(redirect!(index))
}

pub async fn edit(Authenticated(current): Authenticated<User>, role: Role) -> laravel::Result<Page> {
    current.authorize(RolePolicy::update, &role).await?;

    let assigned = role.permission_names().await?;

    Ok(inertia::render(
        "roles/Edit",
        props! { role, assigned, permissions => permission_names().await? },
    ))
}

pub async fn update(mut role: Role, Valid(input): Valid<EditRole>) -> laravel::Result<Redirect> {
    update!(role { ..&input }).await?;

    role.sync_permissions(&input.permissions).await?;

    inertia::flash("toast", "Role updated.")?;

    Ok(redirect!(index))
}

pub async fn destroy(Authenticated(current): Authenticated<User>, role: Role) -> laravel::Result<Redirect> {
    current.authorize(RolePolicy::delete, &role).await?;

    role.delete().await?;

    inertia::flash("toast", "Role deleted.")?;

    Ok(redirect!(index))
}

async fn role_rows(filters: &RoleFilters) -> laravel::Result<Paginator<RoleRow>> {
    let mut roles = Role::query().with_count(Role::permissions);

    if let Some(search) = &filters.search {
        roles = roles.filter(Role::name.contains(search));
    }

    roles = match filters.sort {
        Some(sort) => roles.order_by(filters.direction.order(sort.column())),
        None => roles.order_by(Role::name),
    };

    Ok(roles
        .order_by(Role::id)
        .paginate(filters.per_page)
        .await?
        .with_query_string()
        .map(|role| RoleRow {
            protected: role.name == ADMIN_ROLE,
            role,
        }))
}

async fn permission_names() -> laravel::Result<Vec<String>> {
    Permission::query()
        .order_by(Permission::name)
        .pluck(Permission::name)
        .await
}
