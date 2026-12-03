use laravel::event::{Event, listener};
use laravel::model::Deleted;
use laravel_permission::HasRoles;

use crate::events::ExampleEvent;
use crate::models::User;

#[listener]
pub async fn handle_example(event: Event<ExampleEvent>) {
    tracing::info!(id = event.id, "Example event received");
}

// Role assignments aren't foreign keys to `users`, so they would outlive a deleted user.
#[listener]
pub async fn forget_deleted_user_roles(event: Event<Deleted<User>>) -> laravel::Result<()> {
    event.model.forget_roles_and_permissions().await
}
