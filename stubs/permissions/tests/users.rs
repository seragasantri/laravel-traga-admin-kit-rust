use app::models::User;
use laravel::model::create;
use laravel::testing::prelude::*;
use laravel_permission::{HasRoles, Permission, Role};

#[laravel::test]
async fn regular_users_cannot_manage_users(app: Application) -> laravel::Result<()> {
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
    app.assert_database_missing("users", json!({ "email": "abigail@example.com" }))
        .await;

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
        .component("users/Index")
        .missing("users")
        .equals("roles", json!(["admin"]))
        .load_deferred_props()
        .await
        .has_count("users.data", 1)
        .first("users.data", |row| {
            row.equals("email", &user.email)
                .equals("roles", json!([]))
                .missing("password")
                .missing("remember_token")
                .etc()
        });

    Ok(())
}

#[laravel::test]
async fn the_user_table_sorts_and_pages(app: Application) -> laravel::Result<()> {
    let admin = create!(User::factory().admin() { name: "Zed" }).await?;
    create!(User::factory() { name: "Amy" }).await?;
    create!(User::factory() { name: "Mia" }).await?;

    let page = app
        .get("/users?sort=name&direction=desc&per_page=5")
        .acting_as(&admin)
        .await
        .assert_inertia()
        .equals("filters.sort", "name")
        .equals("filters.direction", "desc")
        .load_deferred_props()
        .await;

    page.equals("users.per_page", 5)
        .equals("users.total", 3)
        .first("users.data", |row| row.equals("name", "Zed").etc());

    app.get("/users?sort=password&direction=sideways")
        .acting_as(&admin)
        .await
        .assert_inertia()
        .equals("filters.sort", json!(null))
        .equals("filters.direction", "asc");

    Ok(())
}

#[laravel::test]
async fn users_can_be_filtered_by_role(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    User::factory().count(2).create().await?;

    app.get("/users?role=admin")
        .acting_as(&admin)
        .await
        .assert_inertia()
        .load_deferred_props()
        .await
        .has_count("users.data", 1)
        .first("users.data", |row| {
            row.equals("id", admin.id).equals("roles", json!(["admin"])).etc()
        });

    Ok(())
}

#[laravel::test]
async fn admins_can_create_users_with_roles(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    app.post("/users")
        .acting_as(&admin)
        .form([
            ("name", "Abigail"),
            ("email", "Abigail@Example.com"),
            ("password", "secret-password"),
            ("password_confirmation", "secret-password"),
            ("roles[]", "admin"),
        ])
        .await
        .assert_redirect();

    let abigail = User::query()
        .filter(User::email.eq("abigail@example.com"))
        .first()
        .await?
        .expect("the user was created");
    assert!(abigail.has_role("admin").await?);

    Ok(())
}

#[laravel::test]
async fn the_user_page_loads_their_access(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let user = User::factory().admin().create().await?;

    app.get(format!("/users/{}", user.id))
        .acting_as(&admin)
        .await
        .assert_inertia()
        .component("users/Show")
        .equals("canDelete", true)
        .missing("access")
        .load_deferred_props()
        .await
        .equals("access.roles", json!(["admin"]))
        .has_count("access.permissions", 12);

    Ok(())
}

#[laravel::test]
async fn admins_can_update_users_without_changing_their_password(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let user = User::factory().create().await?;

    app.put(format!("/users/{}", user.id))
        .acting_as(&admin)
        .form([
            ("name", "Renamed"),
            ("email", user.email.as_str()),
            ("password", ""),
            ("password_confirmation", ""),
        ])
        .await
        .assert_redirect_to(format!("/users/{}", user.id));

    app.assert_database_has("users", json!({ "id": user.id, "name": "Renamed" }))
        .await;

    app.post("/login")
        .form([("email", user.email.as_str()), ("password", "password")])
        .await
        .assert_authenticated_as(&user);

    Ok(())
}

#[laravel::test]
async fn admins_keep_their_own_roles(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    app.put(format!("/users/{}", admin.id))
        .acting_as(&admin)
        .form([("name", admin.name.as_str()), ("email", admin.email.as_str())])
        .await
        .assert_redirect();

    assert!(admin.has_role("admin").await?);

    Ok(())
}

#[laravel::test]
async fn unknown_roles_are_rejected(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let user = User::factory().create().await?;

    app.put(format!("/users/{}", user.id))
        .acting_as(&admin)
        .from(&format!("/users/{}/edit", user.id))
        .form([
            ("name", user.name.as_str()),
            ("email", user.email.as_str()),
            ("roles[]", "ghost"),
        ])
        .await
        .assert_redirect_back_with_errors(&["roles.0"]);

    Ok(())
}

#[laravel::test]
async fn permissions_decide_what_each_role_may_do(app: Application) -> laravel::Result<()> {
    let auditor = Role::find_or_create("auditor").await?;
    auditor
        .give_permission_to(&Permission::named("users.view").await?)
        .await?;
    let user = User::factory().create().await?;
    user.assign_role("auditor").await?;

    app.get("/users").acting_as(&user).await.assert_ok();
    app.get("/users/create").acting_as(&user).await.assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn admins_can_delete_other_users_but_not_themselves(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let user = User::factory().admin().create().await?;

    app.delete(format!("/users/{}", user.id))
        .acting_as(&admin)
        .await
        .assert_redirect_to("/users");

    app.assert_model_missing(&user).await;
    app.assert_database_missing("model_has_roles", json!({ "model_id": user.id }))
        .await;

    app.delete(format!("/users/{}", admin.id))
        .acting_as(&admin)
        .await
        .assert_forbidden();

    app.assert_model_exists(&admin).await;

    Ok(())
}
