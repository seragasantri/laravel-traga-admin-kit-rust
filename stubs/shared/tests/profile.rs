use app::models::User;
use laravel::testing::prelude::*;

#[laravel::test]
async fn the_profile_page_renders(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.get("/profile")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("profile/Edit");

    Ok(())
}

#[laravel::test]
async fn users_can_update_their_profile(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.put("/profile")
        .acting_as(&user)
        .form([("name", "Renamed"), ("email", "Renamed@Example.com")])
        .await
        .assert_redirect_to("/profile");

    app.assert_database_has(
        "users",
        json!({ "id": user.id, "name": "Renamed", "email": "renamed@example.com" }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn users_can_keep_their_own_email(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.put("/profile")
        .acting_as(&user)
        .form([("name", "Renamed"), ("email", user.email.as_str())])
        .await
        .assert_redirect_to("/profile");

    Ok(())
}

#[laravel::test]
async fn the_email_cannot_belong_to_someone_else(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let other = User::factory().create().await?;

    app.put("/profile")
        .acting_as(&user)
        .from("/profile")
        .form([("name", "Renamed"), ("email", other.email.as_str())])
        .await
        .assert_redirect_back_with_errors(&["email"]);

    Ok(())
}

#[laravel::test]
async fn users_can_change_their_password(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.put("/profile/password")
        .acting_as(&user)
        .form([
            ("current_password", "password"),
            ("password", "brand-new-password"),
            ("password_confirmation", "brand-new-password"),
        ])
        .await
        .assert_redirect_to("/profile");

    app.post("/logout").acting_as(&user).await;

    app.post("/login")
        .form([("email", user.email.as_str()), ("password", "brand-new-password")])
        .await
        .assert_authenticated_as(&user);

    Ok(())
}

#[laravel::test]
async fn changing_the_password_needs_the_current_one(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.put("/profile/password")
        .acting_as(&user)
        .from("/profile")
        .form([
            ("current_password", "wrong-password"),
            ("password", "brand-new-password"),
            ("password_confirmation", "brand-new-password"),
        ])
        .await
        .assert_redirect_back_with_errors(&["current_password"]);

    Ok(())
}

#[laravel::test]
async fn users_can_delete_their_account(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.delete("/profile")
        .acting_as(&user)
        .form([("password", "password")])
        .await
        .assert_redirect_to("/")
        .assert_guest();

    app.assert_model_missing(&user).await;

    Ok(())
}

#[laravel::test]
async fn deleting_an_account_needs_the_password(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.delete("/profile")
        .acting_as(&user)
        .from("/profile")
        .form([("password", "wrong-password")])
        .await
        .assert_redirect_back_with_errors(&["password"]);

    app.assert_model_exists(&user).await;

    Ok(())
}
