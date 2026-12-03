use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::pagination::Paginator;
use laravel::prelude::*;
use laravel_permission::{Permission, Role};
use serde::{Deserialize, Serialize};

use crate::http::sorting::SortDirection;
use crate::models::{ADMIN_ROLE, PermissionPolicy, User, is_built_in};

#[derive(Clone, Copy, Deserialize, Serialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum PermissionSort {
    Name,
    CreatedAt,
}

impl PermissionSort {
    fn column(self) -> &'static str {
        match self {
            Self::Name => "name",
            Self::CreatedAt => "created_at",
        }
    }
}

#[laravel::query]
#[derive(Clone, Serialize)]
pub struct PermissionFilters {
    #[validate(max_length(100))]
    search: Option<String>,
    sort: Option<PermissionSort>,
    #[default]
    direction: SortDirection,
    #[default = 10]
    #[validate(min_value(5), max_value(100))]
    per_page: u64,
}

#[laravel::input(fills = Permission)]
#[validate(authorize(PermissionPolicy::create))]
pub struct NewPermission {
    #[transform(lowercase)]
    #[validate(required, max_length(255), unique(Permission::name))]
    pub name: String,
}

#[laravel::input(fills = Permission)]
#[validate(authorize(PermissionPolicy::update, route("permission")))]
pub struct EditPermission {
    #[transform(lowercase)]
    #[validate(required, max_length(255), unique(Permission::name, ignore = route("permission")))]
    pub name: String,
}

/// A permission in the table. Built-in permissions can't be renamed or deleted.
#[derive(Serialize)]
struct PermissionRow {
    #[serde(flatten)]
    permission: Permission,
    protected: bool,
}

pub async fn index(
    Authenticated(current): Authenticated<User>,
    Query(filters): Query<PermissionFilters>,
) -> laravel::Result<Page> {
    current.authorize(PermissionPolicy::view_any, ()).await?;

    let query = filters.clone();

    Ok(inertia::render(
        "permissions/Index",
        props! {
            filters,
            permissions => inertia::defer(async move || permission_rows(&query).await),
        },
    ))
}

pub async fn create(Authenticated(current): Authenticated<User>) -> laravel::Result<Page> {
    current.authorize(PermissionPolicy::create, ()).await?;

    Ok(inertia::render("permissions/Create", ()))
}

pub async fn store(Valid(input): Valid<NewPermission>) -> laravel::Result<Redirect> {
    let permission = create!(Permission { ..&input }).await?;

    // The admin role keeps every permission, including new ones.
    Role::named(ADMIN_ROLE).await?.give_permission_to(&permission).await?;

    inertia::flash("toast", "Permission created.")?;

    Ok(redirect!(index))
}

pub async fn edit(Authenticated(current): Authenticated<User>, permission: Permission) -> laravel::Result<Page> {
    current.authorize(PermissionPolicy::update, &permission).await?;

    Ok(inertia::render("permissions/Edit", props! { permission }))
}

pub async fn update(mut permission: Permission, Valid(input): Valid<EditPermission>) -> laravel::Result<Redirect> {
    update!(permission { ..&input }).await?;

    inertia::flash("toast", "Permission updated.")?;

    Ok(redirect!(index))
}

pub async fn destroy(Authenticated(current): Authenticated<User>, permission: Permission) -> laravel::Result<Redirect> {
    current.authorize(PermissionPolicy::delete, &permission).await?;

    permission.delete().await?;

    inertia::flash("toast", "Permission deleted.")?;

    Ok(redirect!(index))
}

async fn permission_rows(filters: &PermissionFilters) -> laravel::Result<Paginator<PermissionRow>> {
    let mut permissions = Permission::query().with_count(Permission::roles);

    if let Some(search) = &filters.search {
        permissions = permissions.filter(Permission::name.contains(search));
    }

    permissions = match filters.sort {
        Some(sort) => permissions.order_by(filters.direction.order(sort.column())),
        None => permissions.order_by(Permission::name),
    };

    Ok(permissions
        .order_by(Permission::id)
        .paginate(filters.per_page)
        .await?
        .with_query_string()
        .map(|permission| PermissionRow {
            protected: is_built_in(&permission),
            permission,
        }))
}
