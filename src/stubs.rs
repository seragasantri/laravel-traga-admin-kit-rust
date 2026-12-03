use std::collections::BTreeMap;
use std::path::PathBuf;

use include_dir::{Dir, include_dir};

static SHARED: Dir = include_dir!("$CARGO_MANIFEST_DIR/stubs/shared");
static USERS: Dir = include_dir!("$CARGO_MANIFEST_DIR/stubs/users");
static PERMISSIONS: Dir = include_dir!("$CARGO_MANIFEST_DIR/stubs/permissions");

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Stack {
    /// Users, with an `is_admin` flag deciding who manages them.
    Users,
    /// Users, roles, and permissions through `laravel-permission-role-rust`.
    Permissions,
}

/// Every file the stack installs, keyed by its path in the application. A stack's own files
/// replace shared files at the same path.
pub fn files(stack: Stack) -> BTreeMap<PathBuf, &'static [u8]> {
    let mut files = BTreeMap::new();

    collect(&SHARED, &mut files);
    collect(
        match stack {
            Stack::Users => &USERS,
            Stack::Permissions => &PERMISSIONS,
        },
        &mut files,
    );

    files
}

fn collect(dir: &'static Dir<'static>, files: &mut BTreeMap<PathBuf, &'static [u8]>) {
    for file in dir.files() {
        files.insert(file.path().to_path_buf(), file.contents());
    }

    for dir in dir.dirs() {
        collect(dir, files);
    }
}

#[cfg(test)]
mod tests {
    use std::path::Path;

    use super::*;

    #[test]
    fn stack_files_replace_shared_files() {
        let users = files(Stack::Users);
        let permissions = files(Stack::Permissions);

        assert!(users.contains_key(Path::new("src/models/user.rs")));
        assert_ne!(
            users[Path::new("src/models/user.rs")],
            permissions[Path::new("src/models/user.rs")]
        );
        assert!(permissions.contains_key(Path::new("resources/js/pages/roles/Index.tsx")));
        assert!(!users.contains_key(Path::new("resources/js/pages/roles/Index.tsx")));
    }

    #[test]
    fn both_stacks_share_the_auth_pages() {
        for stack in [Stack::Users, Stack::Permissions] {
            assert!(files(stack).contains_key(Path::new("resources/js/pages/auth/Login.tsx")));
        }
    }
}
