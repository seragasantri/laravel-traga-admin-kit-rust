use laravel::auth::{Access, Authenticatable, RememberToken, policy};
use laravel::hash::PasswordHash;
use laravel::mail::Address;
use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

/// What administrators may do. The frontend checks these names, the same as it would with roles
/// and permissions installed.
pub const ADMIN_PERMISSIONS: [&str; 4] = ["users.view", "users.create", "users.update", "users.delete"];

#[model]
#[derive(Authenticatable)]
pub struct User {
    pub id: i64,
    pub name: String,
    pub email: String,
    pub email_verified_at: Option<Timestamp>,
    #[serde(skip)]
    pub password: PasswordHash,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    #[default]
    pub is_admin: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl User {
    /// Without roles and permissions installed, every user is either an admin or a member.
    pub fn role(&self) -> &'static str {
        if self.is_admin { "admin" } else { "member" }
    }

    pub fn permissions(&self) -> &'static [&'static str] {
        if self.is_admin { &ADMIN_PERMISSIONS } else { &[] }
    }
}

impl From<&User> for Address {
    fn from(user: &User) -> Self {
        Address::new(&user.email).with_name(&user.name)
    }
}

pub struct UserPolicy;

#[policy]
impl UserPolicy {
    pub fn view_any(user: &User) -> bool {
        user.is_admin
    }

    pub fn view(user: &User, _target: &User) -> bool {
        user.is_admin
    }

    pub fn create(user: &User) -> bool {
        user.is_admin
    }

    pub fn update(user: &User, _target: &User) -> bool {
        user.is_admin
    }

    pub fn delete(user: &User, target: &User) -> Access {
        if !user.is_admin {
            return Access::deny("This action is unauthorized.");
        }

        if user.id == target.id {
            return Access::deny("You can't delete your own account here. Use your profile instead.");
        }

        Access::allow()
    }
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        create!(User {
            name: fake.name(),
            email: fake.unique().email(),
            email_verified_at: laravel::now(),
            password: "password",
        })
    }

    pub fn unverified(self) -> Self {
        self.state(|user, _| user.email_verified_at(None::<Timestamp>))
    }

    pub fn admin(self) -> Self {
        self.state(|user, _| user.is_admin(true))
    }
}
