use app::models::User;
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn members_cannot_manage_users(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let other = User::factory().create().await?;

    app.get("/users").acting_as(&user).await.assert_forbidden();
    app.get(format!("/users/{}/edit", other.id))
        .acting_as(&user)
        .await
        .assert_forbidden();
    app.delete(format!("/users/{}", other.id))
        .acting_as(&user)
        .await
        .assert_forbidden();

    app.post("/users")
        .acting_as(&user)
        .form([
            ("name", "Abigail"),
            ("email", "abigail@example.com"),
            ("password", "secret-password"),
            ("password_confirmation", "secret-password"),
        ])
        .await
        .assert_forbidden();

    app.assert_model_exists(&other).await;

    Ok(())
}

#[laravel::test]
async fn admins_share_the_user_permissions(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    app.get("/dashboard")
        .acting_as(&admin)
        .await
        .assert_inertia()
        .equals("auth.roles", json!(["admin"]))
        .has_count("auth.permissions", 4);

    Ok(())
}

#[laravel::test]
async fn the_user_table_loads_after_the_page(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let user = User::factory().create().await?;

    app.get(format!("/users?search={}", user.email))
        .acting_as(&admin)
        .await
        .assert_inertia()
        .component("Users/Index")
        .missing("users")
        .equals("roles", json!(["admin", "member"]))
        .load_deferred_props()
        .await
        .has_count("users.data", 1)
        .first("users.data", |row| {
            row.equals("email", &user.email)
                .equals("roles", json!(["member"]))
                .missing("password")
                .etc()
        });

    Ok(())
}

#[laravel::test]
async fn the_user_table_sorts_and_filters(app: Application) -> laravel::Result<()> {
    let admin = create!(User::factory().admin() { name: "Zed" }).await?;
    create!(User::factory() { name: "Amy" }).await?;
    create!(User::factory() { name: "Mia" }).await?;

    app.get("/users?sort=name&direction=desc")
        .acting_as(&admin)
        .await
        .assert_inertia()
        .load_deferred_props()
        .await
        .equals("users.total", 3)
        .first("users.data", |row| row.equals("name", "Zed").etc());

    app.get("/users?role=member&sort=name")
        .acting_as(&admin)
        .await
        .assert_inertia()
        .load_deferred_props()
        .await
        .equals("users.total", 2)
        .first("users.data", |row| row.equals("name", "Amy").etc());

    Ok(())
}

#[laravel::test]
async fn admins_can_create_admins(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    app.post("/users")
        .acting_as(&admin)
        .form([
            ("name", "Abigail"),
            ("email", "Abigail@Example.com"),
            ("password", "secret-password"),
            ("password_confirmation", "secret-password"),
            ("is_admin", "1"),
        ])
        .await
        .assert_redirect();

    app.assert_database_has("users", json!({ "email": "abigail@example.com", "is_admin": true }))
        .await;

    Ok(())
}

#[laravel::test]
async fn admins_can_update_users(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let user = User::factory().create().await?;

    app.put(format!("/users/{}", user.id))
        .acting_as(&admin)
        .form([
            ("name", "Renamed"),
            ("email", user.email.as_str()),
            ("password", ""),
            ("password_confirmation", ""),
            ("is_admin", "1"),
        ])
        .await
        .assert_redirect_to(format!("/users/{}", user.id));

    app.assert_database_has("users", json!({ "id": user.id, "name": "Renamed", "is_admin": true }))
        .await;

    app.post("/login")
        .form([("email", user.email.as_str()), ("password", "password")])
        .await
        .assert_authenticated_as(&user);

    Ok(())
}

#[laravel::test]
async fn admins_stay_admins_when_editing_themselves(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    app.put(format!("/users/{}", admin.id))
        .acting_as(&admin)
        .form([("name", admin.name.as_str()), ("email", admin.email.as_str())])
        .await
        .assert_redirect();

    app.assert_database_has("users", json!({ "id": admin.id, "is_admin": true }))
        .await;

    Ok(())
}

#[laravel::test]
async fn the_user_page_loads_their_access(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    app.get(format!("/users/{}", admin.id))
        .acting_as(&admin)
        .await
        .assert_inertia()
        .component("Users/Show")
        .equals("canDelete", false)
        .load_deferred_props()
        .await
        .equals("access.roles", json!(["admin"]))
        .has_count("access.permissions", 4);

    Ok(())
}

#[laravel::test]
async fn admins_can_delete_other_users_but_not_themselves(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let user = User::factory().create().await?;

    app.delete(format!("/users/{}", user.id))
        .acting_as(&admin)
        .await
        .assert_redirect_to("/users");

    app.assert_model_missing(&user).await;

    app.delete(format!("/users/{}", admin.id))
        .acting_as(&admin)
        .await
        .assert_forbidden();

    app.assert_model_exists(&admin).await;

    Ok(())
}
