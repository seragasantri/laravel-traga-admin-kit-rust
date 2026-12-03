use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Inertia, Page};
use laravel::model::update;
use laravel::prelude::*;

use crate::models::User;

#[laravel::input(fills = User)]
#[validate(anyone)]
pub struct ProfileUpdate {
    #[validate(required, max_length(255))]
    name: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(255), unique(User::email, ignore = user))]
    email: String,
}

#[laravel::input]
#[validate(anyone)]
pub struct AccountDeletion {
    #[validate(required, current_password)]
    password: Password,
}

pub async fn edit() -> Page {
    inertia::render("profile/Edit", ())
}

pub async fn update(
    Authenticated(mut user): Authenticated<User>,
    Valid(input): Valid<ProfileUpdate>,
) -> laravel::Result<Redirect> {
    update!(user { ..&input }).await?;

    inertia::flash("toast", "Profile updated.")?;

    Ok(redirect!(edit))
}

pub async fn destroy(
    auth: Auth<User>,
    inertia: Inertia,
    Authenticated(user): Authenticated<User>,
    Valid(_): Valid<AccountDeletion>,
) -> laravel::Result<Redirect> {
    auth.logout().await?;
    user.delete().await?;

    inertia.clear_history();

    Ok(Redirect::to("/"))
}
