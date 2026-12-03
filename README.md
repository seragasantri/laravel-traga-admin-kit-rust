# laravel-traga-admin-kit-rust

An admin starter kit for [Laravel for Rust](https://github.com/laravel/rust-framework) applications. One command adds authentication, a dashboard, profile settings, and user management to a new application, with an Inertia + React + TypeScript + Tailwind frontend in blue and white.

It can also install roles and permissions through [laravel-permission-role-rust](https://crates.io/crates/laravel-permission-role-rust), with pages to manage both.

## What you get

- **Pages:** welcome, log in, register, forgot and reset password, dashboard, profile, users, and with roles and permissions installed, roles and permissions.
- **Tables:** built with TanStack Table, with server-side sorting, search, filters, and pagination. A spinner shows while a table loads a new page.
- **Searchable selects:** every select, including the multi-select for a user's roles, can be searched.
- **Skeletons:** cards whose data is still loading show shimmering placeholders. The data comes from Inertia deferred props, so pages appear right away.
- **Page loading:** a spinner shows while Inertia loads another page.
- **Feature tests** for every page and action.

## Requirements

- A new Laravel for Rust 0.1.4 application with the Inertia React frontend.
- Node.js and npm.

> [!WARNING]
> Install the kit in a new application. It replaces pages, routes, models, and module files such as `src/models/mod.rs`, `src/http/handlers/mod.rs`, and `src/routes/web.rs`. In an application you've already built on, your own models, handlers, and routes stop being loaded, and you'd have to add them back to those files yourself. The installer shows this warning too, and lists the files it would overwrite before changing anything.

## Installation

Install the command:

```shell
cargo install laravel-traga-admin-kit-rust
```

Run it in your application's directory:

```shell
laravel-traga-admin-kit install
```

The installer asks whether to install roles and permissions too, lists any files it would overwrite, and runs `npm install`. It then migrates and seeds the database with `cargo run -- migrate --seed`, so set up your database in `.env` first. If the database doesn't exist yet, `migrate` offers to create it. The first build can take a few minutes.

Afterwards, start the development servers:

```shell
npm run dev
```

Log in as `admin@example.com` with the password `password`.

If the migrations fail, the files are still installed. Fix the error the installer shows, then run `laravel migrate --seed`. The seeder skips a database that already has the admin user, so running it again is safe.

### Options

| Option | Meaning |
| --- | --- |
| `[PATH]` | The application's directory. Defaults to the current directory. |
| `--permissions` | Install roles and permissions without asking. |
| `--users-only` | Install user management without roles and permissions, without asking. |
| `--force` | Overwrite existing files without asking. |
| `--no-npm` | Don't run `npm install`. |
| `--no-migrate` | Don't migrate and seed the database. |

Outside a terminal, such as in CI, pass `--permissions` or `--users-only`, and `--force` if files would be overwritten.

## The two stacks

### Users only

Users have an `is_admin` flag. Administrators can manage every user, and other users only see their dashboard and profile. The installer adds a migration for the column.

### Roles and permissions

The installer adds `laravel-permission-role-rust` to `Cargo.toml` and registers its service provider in `src/app.rs`. A migration creates these permissions and an `admin` role holding all of them:

| Group | Permissions |
| --- | --- |
| Users | `users.view`, `users.create`, `users.update`, `users.delete` |
| Roles | `roles.view`, `roles.create`, `roles.update`, `roles.delete` |
| Permissions | `permissions.view`, `permissions.create`, `permissions.update`, `permissions.delete` |

Some rules keep someone able to manage access:

- The `admin` role can't be changed or deleted.
- New permissions are given to the `admin` role straight away.
- The built-in permissions above can't be renamed or deleted.
- Administrators can't change their own roles or delete their own account from the users page.

The seeder also creates an `editor` role that can view and update users.

## Frontend building blocks

The files below are in your application after installing, so change them as you like.

| File | What it does |
| --- | --- |
| `resources/js/components/DataTable.tsx` | `DataTable` and `useServerTable` for server-side tables |
| `resources/js/components/ui/Combobox.tsx` | `Combobox` and `MultiCombobox`, searchable selects that also work in forms |
| `resources/js/components/ui/Card.tsx` | `Card` and `CardSkeleton` |
| `resources/js/components/ui/Skeleton.tsx` | `Skeleton` and `SkeletonText` |
| `resources/js/layouts/AppLayout.tsx` | Sidebar, top bar, account menu, toasts, and the page loading spinner |
| `resources/js/hooks/useCan.ts` | Checks the logged-in user's permissions |

### Adding a table

Every table reads the same query parameters: `sort`, `direction` (`asc` or `desc`), `per_page`, `page`, and any filters of its own. On the server, describe them with a query struct, list the columns that may be sorted, and defer the rows so the page renders first:

```rust
#[derive(Clone, Copy, Deserialize, Serialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum PostSort {
    Title,
    CreatedAt,
}

#[laravel::query]
#[derive(Clone, Serialize)]
pub struct PostFilters {
    #[validate(max_length(100))]
    search: Option<String>,
    sort: Option<PostSort>,
    #[default]
    direction: SortDirection,
    #[default = 10]
    #[validate(min_value(5), max_value(100))]
    per_page: u64,
}

pub async fn index(Query(filters): Query<PostFilters>) -> laravel::Result<Page> {
    let query = filters.clone();

    Ok(inertia::render(
        "posts/Index",
        props! {
            filters,
            posts => inertia::defer(async move || post_rows(&query).await),
        },
    ))
}
```

`post_rows` filters, sorts with `filters.direction.order(column)`, and paginates with `.paginate(filters.per_page)` and `.with_query_string()`. See `src/http/handlers/users.rs` for a complete example.

On the page, define the columns once, outside the component. Column ids are the `sort` values the server accepts:

```tsx
const column = createColumnHelper<TableFeatures, Post>();

const columns = column.columns([
    column.accessor('title', { header: 'Title' }),
    column.accessor('created_at', { header: 'Created', cell: (info) => formatDate(info.getValue()) }),
]);

interface Props {
    posts?: Paginator<Post>;
    filters: TableFilters;
}

export default function Index({ posts, filters }: Props) {
    const table = useServerTable('posts', filters);

    return (
        <AppLayout title="Posts">
            <DataTable table={table} data={posts} columns={columns} search="Search posts…" />
        </AppLayout>
    );
}
```

While `posts` is still loading, the table shows skeleton rows. Sorting, searching, and changing pages reload only `posts` and `filters`.

## Testing

The kit's own tests install both stacks into temporary directories:

```shell
cargo test
```

The installed application's tests run with `cargo test` in the application.

## License

MIT
