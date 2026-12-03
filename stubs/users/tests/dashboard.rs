use app::models::User;
use laravel::testing::prelude::*;

#[laravel::test]
async fn admins_see_the_overview(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    User::factory().unverified().count(2).create().await?;

    let response = app.get("/dashboard").acting_as(&admin).await;
    let page = response.assert_inertia();

    page.component("Dashboard")
        .missing("overview")
        .deferred("default", &["overview"]);

    page.load_deferred_props()
        .await
        .equals("overview.stats.0.value", 3)
        .equals("overview.stats.2.key", "admins")
        .equals("overview.stats.2.value", 1)
        .equals("overview.stats.3.value", 1)
        .has_count("overview.signups", 14)
        .has_count("overview.recent", 3);

    Ok(())
}

#[laravel::test]
async fn members_see_no_overview(app: Application) -> laravel::Result<()> {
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
