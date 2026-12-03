use laravel::auth::{Access, policy};
use laravel_permission::{HasRoles, Permission, Role};

use crate::models::User;

/// Holds every permission. It can't be changed or deleted, so someone can always manage access.
pub const ADMIN_ROLE: &str = "admin";

/// The permissions the admin pages check. They can't be renamed or deleted.
pub const BUILT_IN_PERMISSIONS: [&str; 12] = [
    "users.view",
    "users.create",
    "users.update",
    "users.delete",
    "roles.view",
    "roles.create",
    "roles.update",
    "roles.delete",
    "permissions.view",
    "permissions.create",
    "permissions.update",
    "permissions.delete",
];

pub struct RolePolicy;

#[policy]
impl RolePolicy {
    pub async fn view_any(user: &User) -> laravel::Result<bool> {
        user.has_permission_to("roles.view").await
    }

    pub async fn create(user: &User) -> laravel::Result<bool> {
        user.has_permission_to("roles.create").await
    }

    pub async fn update(user: &User, role: &Role) -> laravel::Result<Access> {
        unless_protected(
            user.has_permission_to("roles.update").await?,
            role.name == ADMIN_ROLE,
            "The admin role always has every permission.",
        )
    }

    pub async fn delete(user: &User, role: &Role) -> laravel::Result<Access> {
        unless_protected(
            user.has_permission_to("roles.delete").await?,
            role.name == ADMIN_ROLE,
            "The admin role can't be deleted.",
        )
    }
}

pub struct PermissionPolicy;

#[policy]
impl PermissionPolicy {
    pub async fn view_any(user: &User) -> laravel::Result<bool> {
        user.has_permission_to("permissions.view").await
    }

    pub async fn create(user: &User) -> laravel::Result<bool> {
        user.has_permission_to("permissions.create").await
    }

    pub async fn update(user: &User, permission: &Permission) -> laravel::Result<Access> {
        unless_protected(
            user.has_permission_to("permissions.update").await?,
            is_built_in(permission),
            "Built-in permissions can't be renamed.",
        )
    }

    pub async fn delete(user: &User, permission: &Permission) -> laravel::Result<Access> {
        unless_protected(
            user.has_permission_to("permissions.delete").await?,
            is_built_in(permission),
            "Built-in permissions can't be deleted.",
        )
    }
}

pub fn is_built_in(permission: &Permission) -> bool {
    BUILT_IN_PERMISSIONS.contains(&permission.name.as_str())
}

fn unless_protected(permitted: bool, protected: bool, reason: &str) -> laravel::Result<Access> {
    Ok(match (permitted, protected) {
        (false, _) => Access::deny("This action is unauthorized."),
        (true, true) => Access::deny(reason),
        (true, false) => Access::allow(),
    })
}
