use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::http::middleware::Throttle;
use laravel::prelude::*;
use laravel::routing::resource;

use crate::http::handlers::auth::{new_passwords, password_reset_links, registrations, sessions};
use crate::http::handlers::{dashboard, permissions, profile, profile_password, roles, users, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", sessions::create);
        route.post("/login", sessions::store);

        route.get("/register", registrations::create);
        route.post("/register", registrations::store);

        route.get("/forgot-password", password_reset_links::create);
        route
            .post("/forgot-password", password_reset_links::store)
            .middleware(Throttle::per_minute(6).bucket("passwords"));

        route.get("/reset-password/{token}", new_passwords::create);
        route
            .post("/reset-password", new_passwords::store)
            .middleware(Throttle::per_minute(6).bucket("passwords"));
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/logout", sessions::destroy);

        route.get("/dashboard", dashboard::show);

        route.get("/profile", profile::edit);
        route.put("/profile", profile::update);
        route.delete("/profile", profile::destroy);
        route.put("/profile/password", profile_password::update);

        resource!(users);
        resource!(roles::{index, create, store, edit, update, destroy});
        resource!(permissions::{index, create, store, edit, update, destroy});
    });

    route.fallback(async || laravel::abort(404));
}
