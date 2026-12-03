use app::models::User;
use laravel::testing::prelude::*;

#[laravel::test]
async fn admins_see_the_overview(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    User::factory().count(2).create().await?;

    let response = app.get("/dashboard").acting_as(&admin).await;
    let page = response.assert_inertia();

    page.component("Dashboard")
        .missing("overview")
        .deferred("default", &["overview"]);

    page.load_deferred_props()
        .await
        .has_count("overview.stats", 4)
        .first("overview.stats", |stat| {
            stat.equals("key", "users").equals("value", 3).etc()
        })
        .has_count("overview.signups", 14)
        .has_count("overview.recent", 3);

    Ok(())
}

#[laravel::test]
async fn other_users_see_no_overview(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.get("/dashboard")
        .acting_as(&user)
        .await
        .assert_inertia()
        .load_deferred_props()
        .await
        .equals("overview", json!(null));

    Ok(())
}
