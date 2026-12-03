use laravel::db::seeder;
use laravel::model::create;

use crate::models::User;

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    // The installer seeds every time it runs, so leave a seeded database alone.
    let admin = User::query().filter(User::email.eq("admin@example.com"));

    if admin.exists().await? {
        return Ok(());
    }

    create!(User::factory().admin() {
        name: "Admin",
        email: "admin@example.com",
    })
    .await?;

    User::factory().count(40).create().await?;

    Ok(())
}
