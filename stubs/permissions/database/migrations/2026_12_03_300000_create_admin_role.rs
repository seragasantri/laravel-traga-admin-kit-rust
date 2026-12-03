use laravel::db::AnyTransaction;
use laravel_permission::{Permission, Role};

pub async fn migrate(_tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    let permissions = [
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

    for permission in permissions {
        Permission::find_or_create(permission).await?;
    }

    Role::find_or_create("admin")
        .await?
        .give_permission_to(permissions)
        .await
}
