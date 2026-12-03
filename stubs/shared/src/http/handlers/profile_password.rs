use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia;
use laravel::prelude::*;

use crate::http::handlers::profile;
use crate::models::User;

#[laravel::input]
#[validate(anyone)]
pub struct PasswordUpdate {
    #[validate(required, current_password)]
    current_password: Password,
    #[validate(required, password, confirmed)]
    password: Password,
}

pub async fn update(auth: Auth<User>, Valid(input): Valid<PasswordUpdate>) -> laravel::Result<Redirect> {
    auth.update_password(&input.password).await?;

    inertia::flash("toast", "Password updated.")?;

    Ok(redirect!(profile::edit))
}
