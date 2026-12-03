use laravel::db::seeder;
use laravel::model::create;
use laravel_permission::{HasRoles, Role};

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

    let editor = Role::find_or_create("editor").await?;
    editor.give_permission_to(["users.view", "users.update"]).await?;

    for user in User::factory().count(3).create().await? {
        user.assign_role(&editor).await?;
    }

    User::factory().count(40).create().await?;

    Ok(())
}
