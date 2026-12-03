use std::collections::BTreeMap;

use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::time::{Dates, Timestamp};
use serde::Serialize;

use crate::models::{User, UserPolicy};

#[derive(Serialize)]
struct Overview {
    stats: Vec<Stat>,
    signups: Vec<Signup>,
    recent: Vec<User>,
}

#[derive(Serialize)]
struct Stat {
    key: &'static str,
    label: &'static str,
    value: u64,
}

#[derive(Serialize)]
struct Signup {
    date: String,
    count: u64,
}

#[laravel::auth::page(home)]
pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let can_view_users = user.can(UserPolicy::view_any, ()).await?;

    Ok(inertia::render(
        "Dashboard",
        props! {
            overview => inertia::defer(async move || match can_view_users {
                true => overview().await.map(Some),
                false => Ok(None),
            }),
        },
    ))
}

async fn overview() -> laravel::Result<Overview> {
    let week_ago = laravel::now().minus(7.days());

    let stats = vec![
        Stat {
            key: "users",
            label: "Total users",
            value: User::query().count().await?,
        },
        Stat {
            key: "new_users",
            label: "New this week",
            value: User::query().filter(User::created_at.ge(week_ago)).count().await?,
        },
        Stat {
            key: "admins",
            label: "Administrators",
            value: User::query().filter(User::is_admin.eq(true)).count().await?,
        },
        Stat {
            key: "verified",
            label: "Verified emails",
            value: User::query().filter(!User::email_verified_at.is_null()).count().await?,
        },
    ];

    let recent = User::query()
        .order_by(User::created_at.desc())
        .order_by(User::id.desc())
        .limit(5)
        .get()
        .await?;

    Ok(Overview {
        stats,
        signups: signups().await?,
        recent,
    })
}

/// New users on each of the last fourteen days, oldest first.
async fn signups() -> laravel::Result<Vec<Signup>> {
    let start = laravel::now().minus(13.days()).start_of_day()?;

    let mut counts: BTreeMap<String, u64> = (0..14)
        .map(|day| (start.plus(day.days()).format("%Y-%m-%d").to_string(), 0))
        .collect();

    let created: Vec<Timestamp> = User::query()
        .filter(User::created_at.ge(start))
        .pluck(User::created_at)
        .await?;

    for timestamp in created {
        if let Some(count) = counts.get_mut(&timestamp.format("%Y-%m-%d").to_string()) {
            *count += 1;
        }
    }

    Ok(counts.into_iter().map(|(date, count)| Signup { date, count }).collect())
}
