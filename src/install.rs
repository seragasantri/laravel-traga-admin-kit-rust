use std::fs;
use std::io::IsTerminal;
use std::path::{Path, PathBuf};
use std::process::Command;

use anyhow::{Context, Result, bail};

use crate::patch::{self, Provider};
use crate::stubs::{self, Stack};

const PERMISSION_CRATE: (&str, &str) = ("laravel-permission-role-rust", "0.1");

const NPM_PACKAGES: [(&str, &str); 2] = [("@tanstack/react-table", "^9.3.1"), ("lucide-react", "^1.86.0")];

#[derive(clap::Args)]
pub struct Options {
    /// The application's directory. Defaults to the current directory.
    path: Option<PathBuf>,

    /// Install roles and permissions without asking.
    #[arg(long, conflicts_with = "users_only")]
    permissions: bool,

    /// Install user management without roles and permissions, without asking.
    #[arg(long)]
    users_only: bool,

    /// Overwrite existing files without asking.
    #[arg(long)]
    force: bool,

    /// Don't run `npm install` afterwards.
    #[arg(long)]
    no_npm: bool,

    /// Don't migrate and seed the database afterwards.
    #[arg(long)]
    no_migrate: bool,
}

pub fn run(options: Options) -> Result<()> {
    let root = options.path.clone().unwrap_or_else(|| PathBuf::from("."));
    let interactive = std::io::stdin().is_terminal() && std::io::stdout().is_terminal();

    ensure_laravel_app(&root)?;

    cliclack::intro("Traga Admin Kit")?;
    cliclack::log::warning(
        "Install the kit in a new application. It replaces pages, routes, models, and module files such as \
         src/models/mod.rs, src/http/handlers/mod.rs, and src/routes/web.rs, so features you've already built \
         may stop being loaded.",
    )?;

    let stack = choose_stack(&options, interactive)?;
    let files = stubs::files(stack);

    let overwritten: Vec<&PathBuf> = files
        .iter()
        .filter(|(path, contents)| fs::read(root.join(path)).is_ok_and(|existing| existing != **contents))
        .map(|(path, _)| path)
        .collect();

    if !overwritten.is_empty() && !options.force {
        if !interactive {
            bail!(
                "{} existing files would be overwritten. Pass --force to overwrite them.",
                overwritten.len()
            );
        }

        cliclack::note("These files will be overwritten", list(&overwritten))?;

        if !cliclack::confirm("Overwrite them?").initial_value(true).interact()? {
            cliclack::outro_cancel("Nothing was changed.")?;
            return Ok(());
        }
    }

    for (path, contents) in &files {
        let target = root.join(path);

        if let Some(parent) = target.parent() {
            fs::create_dir_all(parent)?;
        }

        fs::write(&target, contents).with_context(|| format!("Couldn't write {}", target.display()))?;
    }

    cliclack::log::success(format!("Wrote {} files.", files.len()))?;

    if stack == Stack::Permissions {
        install_permission_crate(&root)?;
    }

    update(&root.join("package.json"), |json| {
        patch::add_npm_packages(json, &NPM_PACKAGES)
    })?;

    if !options.no_npm {
        npm_install(&root)?;
    }

    let migrated = !options.no_migrate && migrate(&root)?;

    let next_steps = if migrated {
        "npm run dev"
    } else {
        "laravel migrate --seed      # or: cargo run -- migrate --seed\nnpm run dev"
    };

    cliclack::note(
        "Next steps",
        format!("{next_steps}\n\nLog in as admin@example.com with the password \"password\"."),
    )?;
    cliclack::outro("The admin kit is installed.")?;

    Ok(())
}

fn ensure_laravel_app(root: &Path) -> Result<()> {
    let cargo_toml =
        fs::read_to_string(root.join("Cargo.toml")).with_context(|| format!("{} has no Cargo.toml", root.display()))?;

    if !cargo_toml.contains("laravel-rust") || !root.join("src/app.rs").exists() || !root.join("package.json").exists()
    {
        bail!(
            "{} doesn't look like a Laravel for Rust application with an Inertia frontend.",
            root.display()
        );
    }

    Ok(())
}

fn choose_stack(options: &Options, interactive: bool) -> Result<Stack> {
    if options.permissions {
        return Ok(Stack::Permissions);
    }

    if options.users_only {
        return Ok(Stack::Users);
    }

    if !interactive {
        bail!("Pass --permissions or --users-only when not running in a terminal.");
    }

    let permissions = cliclack::confirm("Install roles and permissions too? (laravel-permission-role-rust)")
        .initial_value(true)
        .interact()?;

    Ok(if permissions { Stack::Permissions } else { Stack::Users })
}

fn install_permission_crate(root: &Path) -> Result<()> {
    let (name, version) = PERMISSION_CRATE;

    update(&root.join("Cargo.toml"), |toml| patch::add_crate(toml, name, version))?;

    let app_rs = root.join("src/app.rs");
    let source = fs::read_to_string(&app_rs)?;

    match patch::register_provider(
        &source,
        "laravel_permission::PermissionServiceProvider",
        "PermissionServiceProvider",
    ) {
        Provider::Registered(patched) => fs::write(&app_rs, patched)?,
        Provider::AlreadyRegistered => {}
        Provider::NeedsManualEdit => cliclack::log::warning(
            "Add `providers.add(laravel_permission::PermissionServiceProvider);` to the `with_providers` call in src/app.rs.",
        )?,
    }

    cliclack::log::success(format!("Added {name} and registered its service provider."))?;

    Ok(())
}

fn update(path: &Path, edit: impl FnOnce(&str) -> Result<Option<String>>) -> Result<()> {
    let contents = fs::read_to_string(path).with_context(|| format!("Couldn't read {}", path.display()))?;

    if let Some(updated) = edit(&contents)? {
        fs::write(path, updated)?;
    }

    Ok(())
}

fn npm_install(root: &Path) -> Result<()> {
    let spinner = cliclack::spinner();
    spinner.start("Installing npm packages...");

    let output = Command::new(if cfg!(windows) { "npm.cmd" } else { "npm" })
        .arg("install")
        .current_dir(root)
        .output();

    match output {
        Ok(output) if output.status.success() => spinner.stop("Installed npm packages."),
        Ok(output) => {
            spinner.error("npm install failed. Run it yourself to see why.");
            cliclack::log::warning(String::from_utf8_lossy(&output.stderr).trim())?;
        }
        Err(_) => spinner.error("npm isn't installed. Run `npm install` once it is."),
    }

    Ok(())
}

/// Migrate and seed through the application's own binary, which works without the `laravel` CLI.
/// The command shares the terminal so `migrate` can offer to create a missing database.
fn migrate(root: &Path) -> Result<bool> {
    cliclack::log::step("Migrating and seeding the database. The first build can take a few minutes.")?;

    let status = Command::new("cargo")
        .args(["run", "--", "migrate", "--seed"])
        .current_dir(root)
        .status();

    match status {
        Ok(status) if status.success() => {
            cliclack::log::success("Migrated and seeded the database.")?;
            Ok(true)
        }
        Ok(_) => {
            cliclack::log::warning(
                "The database wasn't migrated. Fix the error above, then run `laravel migrate --seed`.",
            )?;
            Ok(false)
        }
        Err(_) => {
            cliclack::log::warning("Cargo couldn't be started. Run `laravel migrate --seed` yourself.")?;
            Ok(false)
        }
    }
}

fn list(paths: &[&PathBuf]) -> String {
    paths
        .iter()
        .map(|path| path.display().to_string())
        .collect::<Vec<_>>()
        .join("\n")
}
