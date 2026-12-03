export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
}

/** A user in a table, with the names of their roles. */
export interface UserRow extends User {
    roles: string[];
}

export interface PaginationLink {
    url: string | null;
    label: string;
    page?: number;
    active: boolean;
}

export interface Paginator<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: PaginationLink[];
}

/** The query every server-side table shares: sorting and page size. */
export interface TableFilters {
    sort: string | null;
    direction: 'asc' | 'desc';
    per_page: number;
    search?: string | null;
}

export interface Role {
    id: number;
    name: string;
    created_at: string;
    updated_at: string;
}

/** A role in a table. Protected roles can't be changed or deleted. */
export interface RoleRow extends Role {
    permissions_count: number;
    protected: boolean;
}

export interface Permission {
    id: number;
    name: string;
    created_at: string;
    updated_at: string;
}

/** A permission in a table. Built-in permissions can't be renamed or deleted. */
export interface PermissionRow extends Permission {
    roles_count: number;
    protected: boolean;
}
