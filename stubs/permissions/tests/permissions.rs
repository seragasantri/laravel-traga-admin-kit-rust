use app::models::User;
use laravel::testing::prelude::*;
use laravel_permission::{HasRoles, Permission, Role};

#[laravel::test]
async fn regular_users_cannot_manage_permissions(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.get("/permissions").acting_as(&user).await.assert_forbidden();
    app.post("/permissions")
        .acting_as(&user)
        .form([("name", "posts.view")])
        .await
        .assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn the_permission_table_loads_after_the_page(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    app.get("/permissions?search=users.")
        .acting_as(&admin)
        .await
        .assert_inertia()
        .component("permissions/Index")
        .missing("permissions")
        .load_deferred_props()
        .await
        .equals("permissions.total", 4)
        .first("permissions.data", |row| {
            row.equals("name", "users.create")
                .equals("roles_count", 1)
                .equals("protected", true)
                .etc()
        });

    Ok(())
}

#[laravel::test]
async fn new_permissions_go_to_the_admin_role(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    app.post("/permissions")
        .acting_as(&admin)
        .form([("name", "Posts.Publish")])
        .await
        .assert_redirect_to("/permissions");

    assert!(Role::named("admin").await?.has_permission_to("posts.publish").await?);
    assert!(admin.has_permission_to("posts.publish").await?);

    Ok(())
}

#[laravel::test]
async fn admins_can_rename_and_delete_their_own_permissions(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let permission = Permission::find_or_create("posts.publish").await?;

    app.put(format!("/permissions/{}", permission.id))
        .acting_as(&admin)
        .form([("name", "posts.release")])
        .await
        .assert_redirect_to("/permissions");

    app.assert_database_has("permissions", json!({ "id": permission.id, "name": "posts.release" }))
        .await;

    app.delete(format!("/permissions/{}", permission.id))
        .acting_as(&admin)
        .await
        .assert_redirect_to("/permissions");

    app.assert_model_missing(&permission).await;

    Ok(())
}

#[laravel::test]
async fn built_in_permissions_cannot_be_changed(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let permission = Permission::named("users.view").await?;

    app.put(format!("/permissions/{}", permission.id))
        .acting_as(&admin)
        .form([("name", "users.see")])
        .await
        .assert_forbidden();
    app.delete(format!("/permissions/{}", permission.id))
        .acting_as(&admin)
        .await
        .assert_forbidden();

    app.assert_model_exists(&permission).await;

    Ok(())
}
