use laravel::db::seeder;
use laravel::model::create;

use crate::models::User;

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    create!(User::factory().admin() {
        name: "Admin",
        email: "admin@example.com",
    })
    .await?;

    User::factory().count(40).create().await?;

    Ok(())
}
