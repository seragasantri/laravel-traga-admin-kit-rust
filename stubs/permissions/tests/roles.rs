use app::models::User;
use laravel::testing::prelude::*;
use laravel_permission::{HasRoles, Role};

#[laravel::test]
async fn regular_users_cannot_manage_roles(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.get("/roles").acting_as(&user).await.assert_forbidden();
    app.post("/roles")
        .acting_as(&user)
        .form([("name", "editor")])
        .await
        .assert_forbidden();

    app.assert_database_missing("roles", json!({ "name": "editor" })).await;

    Ok(())
}

#[laravel::test]
async fn the_role_table_loads_after_the_page(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    Role::find_or_create("editor").await?;

    app.get("/roles?sort=name&direction=desc")
        .acting_as(&admin)
        .await
        .assert_inertia()
        .component("roles/Index")
        .missing("roles")
        .load_deferred_props()
        .await
        .has_count("roles.data", 2)
        .first("roles.data", |row| {
            row.equals("name", "editor")
                .equals("permissions_count", 0)
                .equals("protected", false)
                .etc()
        });

    Ok(())
}

#[laravel::test]
async fn admins_can_create_roles_with_permissions(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    app.post("/roles")
        .acting_as(&admin)
        .form([
            ("name", "editor"),
            ("permissions[]", "users.view"),
            ("permissions[]", "users.update"),
        ])
        .await
        .assert_redirect_to("/roles");

    let editor = Role::named("editor").await?;
    assert_eq!(editor.permission_names().await?, ["users.update", "users.view"]);

    Ok(())
}

#[laravel::test]
async fn role_names_are_unique(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    app.post("/roles")
        .acting_as(&admin)
        .from("/roles/create")
        .form([("name", "admin")])
        .await
        .assert_redirect_back_with_errors(&["name"]);

    Ok(())
}

#[laravel::test]
async fn admins_can_update_roles(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let editor = Role::find_or_create("editor").await?;
    editor.give_permission_to("users.view").await?;

    app.get(format!("/roles/{}/edit", editor.id))
        .acting_as(&admin)
        .await
        .assert_inertia()
        .component("roles/Edit")
        .equals("assigned", json!(["users.view"]))
        .has_count("permissions", 12);

    app.put(format!("/roles/{}", editor.id))
        .acting_as(&admin)
        .form([("name", "writer"), ("permissions[]", "roles.view")])
        .await
        .assert_redirect_to("/roles");

    let writer = Role::named("writer").await?;
    assert_eq!(writer.permission_names().await?, ["roles.view"]);

    Ok(())
}

#[laravel::test]
async fn the_admin_role_cannot_be_changed_or_deleted(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let role = Role::named("admin").await?;

    app.get(format!("/roles/{}/edit", role.id))
        .acting_as(&admin)
        .await
        .assert_forbidden();
    app.put(format!("/roles/{}", role.id))
        .acting_as(&admin)
        .form([("name", "admin")])
        .await
        .assert_forbidden();
    app.delete(format!("/roles/{}", role.id))
        .acting_as(&admin)
        .await
        .assert_forbidden();

    assert!(role.has_permission_to("users.delete").await?);

    Ok(())
}

#[laravel::test]
async fn deleting_a_role_takes_it_from_its_users(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let user = User::factory().create().await?;
    let editor = Role::find_or_create("editor").await?;
    user.assign_role(&editor).await?;

    app.delete(format!("/roles/{}", editor.id))
        .acting_as(&admin)
        .await
        .assert_redirect_to("/roles");

    app.assert_model_missing(&editor).await;
    assert!(!user.has_role("editor").await?);

    Ok(())
}
