use std::fs;
use std::path::Path;
use std::process::{Command, Output};

use tempfile::TempDir;

const APP_RS: &str = "use laravel::foundation::ApplicationBuilder;
use laravel::{Application, inertia, model};

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_migrations(laravel::db::migrations!(\"database/migrations\"))
}
";

/// The parts of a new application the installer reads.
fn skeleton() -> TempDir {
    let app = tempfile::tempdir().unwrap();

    fs::create_dir_all(app.path().join("src")).unwrap();
    fs::write(
        app.path().join("Cargo.toml"),
        "[package]\nname = \"app\"\n\n[dependencies]\nlaravel-rust = \"0.1\"\n",
    )
    .unwrap();
    fs::write(app.path().join("src/app.rs"), APP_RS).unwrap();
    fs::write(
        app.path().join("package.json"),
        "{\n    \"dependencies\": {\n        \"react\": \"^19\"\n    }\n}\n",
    )
    .unwrap();

    app
}

fn install(app: &Path, flags: &[&str]) -> Output {
    install_with(app, &[flags, &["--no-npm", "--no-migrate"]].concat())
}

fn install_with(app: &Path, flags: &[&str]) -> Output {
    Command::new(env!("CARGO_BIN_EXE_laravel-traga-admin-kit"))
        .arg("install")
        .arg(app)
        .args(flags)
        .output()
        .unwrap()
}

/// The exact names in a directory, which `Path::exists` can't check on case-insensitive file systems.
fn entries(dir: &Path) -> Vec<String> {
    fs::read_dir(dir)
        .unwrap()
        .map(|entry| entry.unwrap().file_name().to_string_lossy().into_owned())
        .collect()
}

fn read(app: &Path, path: &str) -> String {
    fs::read_to_string(app.join(path)).unwrap()
}

#[test]
fn installs_roles_and_permissions() {
    let app = skeleton();

    let output = install(app.path(), &["--permissions"]);
    let stderr = String::from_utf8_lossy(&output.stderr);
    assert!(output.status.success(), "{stderr}");
    assert!(stderr.contains("Install the kit in a new application."));

    assert!(app.path().join("resources/js/pages/roles/Index.tsx").exists());
    assert!(app.path().join("resources/js/components/DataTable.tsx").exists());
    assert!(app.path().join("src/http/handlers/permissions.rs").exists());
    assert!(read(app.path(), "src/models/user.rs").contains("impl HasRoles for User {}"));
    assert!(read(app.path(), "Cargo.toml").contains("laravel-permission-role-rust = \"0.1\""));
    assert!(read(app.path(), "src/app.rs").contains("providers.add(PermissionServiceProvider);"));
    assert!(read(app.path(), "package.json").contains("\"@tanstack/react-table\""));
}

#[test]
fn installs_users_without_roles_and_permissions() {
    let app = skeleton();

    let output = install(app.path(), &["--users-only"]);
    assert!(output.status.success(), "{}", String::from_utf8_lossy(&output.stderr));

    assert!(entries(&app.path().join("resources/js/pages")).contains(&"Users".to_owned()));
    assert!(app.path().join("resources/js/pages/Users/Index.tsx").exists());
    assert!(!app.path().join("resources/js/pages/roles/Index.tsx").exists());
    assert!(read(app.path(), "src/models/user.rs").contains("pub is_admin: bool"));
    assert!(!read(app.path(), "Cargo.toml").contains("laravel-permission-role-rust"));
    assert_eq!(read(app.path(), "src/app.rs"), APP_RS);
}

#[test]
fn installing_twice_changes_nothing() {
    let app = skeleton();

    install(app.path(), &["--permissions"]);
    let cargo_toml = read(app.path(), "Cargo.toml");
    let app_rs = read(app.path(), "src/app.rs");

    let output = install(app.path(), &["--permissions"]);
    assert!(output.status.success(), "{}", String::from_utf8_lossy(&output.stderr));

    assert_eq!(read(app.path(), "Cargo.toml"), cargo_toml);
    assert_eq!(read(app.path(), "src/app.rs"), app_rs);
}

#[test]
fn changed_files_need_force_outside_a_terminal() {
    let app = skeleton();
    fs::create_dir_all(app.path().join("src/models")).unwrap();
    fs::write(app.path().join("src/models/user.rs"), "// mine").unwrap();

    let output = install(app.path(), &["--users-only"]);
    assert!(!output.status.success());
    assert!(String::from_utf8_lossy(&output.stderr).contains("--force"));
    assert_eq!(read(app.path(), "src/models/user.rs"), "// mine");

    let output = install(app.path(), &["--users-only", "--force"]);
    assert!(output.status.success());
    assert_ne!(read(app.path(), "src/models/user.rs"), "// mine");
}

#[test]
fn a_failed_migration_still_installs_the_kit() {
    let app = skeleton();

    // The skeleton can't be built, so `cargo run -- migrate` fails.
    let output = install_with(app.path(), &["--users-only", "--no-npm"]);
    let stderr = String::from_utf8_lossy(&output.stderr);

    assert!(output.status.success(), "{stderr}");
    assert!(stderr.contains("The database wasn't migrated"));
    assert!(stderr.contains("laravel migrate --seed"));
    assert!(app.path().join("src/models/user.rs").exists());
}

#[test]
fn the_stack_must_be_chosen_outside_a_terminal() {
    let app = skeleton();

    let output = install(app.path(), &[]);

    assert!(!output.status.success());
    assert!(String::from_utf8_lossy(&output.stderr).contains("--users-only"));
}

#[test]
fn other_projects_are_refused() {
    let app = tempfile::tempdir().unwrap();
    fs::write(app.path().join("Cargo.toml"), "[package]\nname = \"other\"\n").unwrap();

    let output = install(app.path(), &["--permissions"]);

    assert!(!output.status.success());
    assert!(String::from_utf8_lossy(&output.stderr).contains("doesn't look like a Laravel for Rust application"));
    assert!(!app.path().join("src").exists());
}
