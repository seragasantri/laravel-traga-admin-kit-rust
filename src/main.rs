mod install;
mod patch;
mod stubs;

use clap::{Parser, Subcommand};

/// Admin starter kit for Laravel for Rust applications.
#[derive(Parser)]
#[command(name = "laravel-traga-admin-kit", version)]
struct Cli {
    #[command(subcommand)]
    command: Command,
}

#[derive(Subcommand)]
enum Command {
    /// Install the admin kit into a Laravel for Rust application.
    Install(install::Options),
}

fn main() -> anyhow::Result<()> {
    match Cli::parse().command {
        Command::Install(options) => install::run(options),
    }
}
