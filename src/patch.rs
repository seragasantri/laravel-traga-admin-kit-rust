//! Edits to files the application already has. Each function takes the file's contents and
//! returns the new contents, or `None` when the file already has the change.

use anyhow::{Context, Result, bail};
use serde_json::{Map, Value};
use toml_edit::{DocumentMut, value};

/// Add a crate to `[dependencies]` in `Cargo.toml`.
pub fn add_crate(cargo_toml: &str, name: &str, version: &str) -> Result<Option<String>> {
    let mut document: DocumentMut = cargo_toml.parse().context("Cargo.toml isn't valid TOML")?;

    let Some(dependencies) = document
        .get_mut("dependencies")
        .and_then(|item| item.as_table_like_mut())
    else {
        bail!("Cargo.toml has no [dependencies] table");
    };

    if dependencies.contains_key(name) {
        return Ok(None);
    }

    dependencies.insert(name, value(version));

    Ok(Some(document.to_string()))
}

pub enum Provider {
    Registered(String),
    AlreadyRegistered,
    /// The application registers providers of its own, so the closure needs a hand edit.
    NeedsManualEdit,
}

/// Register a service provider in `src/app.rs`, right after `Application::configure()`.
pub fn register_provider(app_rs: &str, import: &str, provider: &str) -> Provider {
    if app_rs.contains(provider) {
        return Provider::AlreadyRegistered;
    }

    if app_rs.contains(".with_providers(") {
        return Provider::NeedsManualEdit;
    }

    let Some(configure) = app_rs.find("Application::configure()") else {
        return Provider::NeedsManualEdit;
    };

    let indent = line_indent(app_rs, configure);
    let call_end = configure + "Application::configure()".len();
    let registration = format!(
        "\n{indent}    .with_providers(|providers| {{\n{indent}        providers.add({provider});\n{indent}    }})"
    );

    let mut patched = String::with_capacity(app_rs.len() + registration.len() + import.len() + 8);
    patched.push_str(&app_rs[..call_end]);
    patched.push_str(&registration);
    patched.push_str(&app_rs[call_end..]);

    Provider::Registered(add_import(&patched, import))
}

/// Insert `use {import};` after the last `use laravel` import, or at the top of the file.
fn add_import(source: &str, import: &str) -> String {
    let line = format!("use {import};\n");
    let mut offset = 0;
    let mut insert_at = 0;

    for source_line in source.split_inclusive('\n') {
        offset += source_line.len();

        if source_line.starts_with("use laravel") {
            insert_at = offset;
        }
    }

    format!("{}{line}{}", &source[..insert_at], &source[insert_at..])
}

fn line_indent(source: &str, at: usize) -> &str {
    let start = source[..at].rfind('\n').map_or(0, |newline| newline + 1);
    let line = &source[start..at];

    &line[..line.len() - line.trim_start().len()]
}

/// Add npm packages to `dependencies` in `package.json`, keeping the list sorted.
pub fn add_npm_packages(package_json: &str, packages: &[(&str, &str)]) -> Result<Option<String>> {
    let mut document: Value = serde_json::from_str(package_json).context("package.json isn't valid JSON")?;

    let Some(root) = document.as_object_mut() else {
        bail!("package.json isn't a JSON object");
    };

    let dependencies = root
        .entry("dependencies")
        .or_insert_with(|| Value::Object(Map::new()))
        .as_object_mut()
        .context("package.json's dependencies aren't an object")?;

    let missing: Vec<_> = packages
        .iter()
        .filter(|(name, _)| !dependencies.contains_key(*name))
        .collect();

    if missing.is_empty() {
        return Ok(None);
    }

    for (name, version) in missing {
        dependencies.insert((*name).to_owned(), Value::String((*version).to_owned()));
    }

    dependencies.sort_keys();

    Ok(Some(to_json(&document)?))
}

/// Pretty JSON with the four-space indent the application skeleton uses.
fn to_json(document: &Value) -> Result<String> {
    let mut output = Vec::new();
    let formatter = serde_json::ser::PrettyFormatter::with_indent(b"    ");
    let mut serializer = serde_json::Serializer::with_formatter(&mut output, formatter);

    serde::Serialize::serialize(document, &mut serializer)?;
    output.push(b'\n');

    Ok(String::from_utf8(output)?)
}

#[cfg(test)]
mod tests {
    use super::*;

    const APP_RS: &str = "use laravel::foundation::ApplicationBuilder;
use laravel::{Application, inertia, model};

use crate::routes;

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_migrations(laravel::db::migrations!(\"database/migrations\"))
}
";

    #[test]
    fn registers_the_provider_after_configure() {
        let Provider::Registered(patched) = register_provider(
            APP_RS,
            "laravel_permission::PermissionServiceProvider",
            "PermissionServiceProvider",
        ) else {
            panic!("expected the provider to be registered");
        };

        assert_eq!(
            patched,
            "use laravel::foundation::ApplicationBuilder;
use laravel::{Application, inertia, model};
use laravel_permission::PermissionServiceProvider;

use crate::routes;

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_providers(|providers| {
            providers.add(PermissionServiceProvider);
        })
        .with_migrations(laravel::db::migrations!(\"database/migrations\"))
}
"
        );
    }

    #[test]
    fn leaves_registered_providers_alone() {
        let Provider::Registered(patched) = register_provider(APP_RS, "a::Provider", "Provider") else {
            panic!("expected the provider to be registered");
        };

        assert!(matches!(
            register_provider(&patched, "a::Provider", "Provider"),
            Provider::AlreadyRegistered
        ));
    }

    #[test]
    fn asks_for_a_hand_edit_when_the_app_has_providers() {
        let app_rs = APP_RS.replace(
            "Application::configure()",
            "Application::configure()\n        .with_providers(|providers| {})",
        );

        assert!(matches!(
            register_provider(&app_rs, "a::Provider", "Provider"),
            Provider::NeedsManualEdit
        ));
    }

    #[test]
    fn adds_a_crate_once() {
        let cargo_toml = "[package]\nname = \"app\"\n\n[dependencies]\nserde = \"1\"\n";

        let patched = add_crate(cargo_toml, "laravel-permission-role-rust", "0.1")
            .unwrap()
            .unwrap();

        assert!(patched.contains("laravel-permission-role-rust = \"0.1\""));
        assert!(
            add_crate(&patched, "laravel-permission-role-rust", "0.1")
                .unwrap()
                .is_none()
        );
    }

    #[test]
    fn adds_npm_packages_in_order() {
        let package_json = "{\n    \"private\": true,\n    \"dependencies\": {\n        \"react\": \"^19\",\n        \"@inertiajs/react\": \"^3\"\n    }\n}\n";

        let patched = add_npm_packages(package_json, &[("lucide-react", "^1"), ("react", "^18")])
            .unwrap()
            .unwrap();

        assert_eq!(
            patched,
            "{\n    \"private\": true,\n    \"dependencies\": {\n        \"@inertiajs/react\": \"^3\",\n        \"lucide-react\": \"^1\",\n        \"react\": \"^19\"\n    }\n}\n"
        );
        assert!(add_npm_packages(&patched, &[("lucide-react", "^1")]).unwrap().is_none());
    }
}
