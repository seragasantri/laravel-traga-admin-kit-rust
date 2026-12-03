import { usePage } from '@inertiajs/react';

/** Whether the logged-in user has a permission, directly or through a role. */
export function useCan(): (permission: string) => boolean {
    const { permissions } = usePage().props.auth;

    return (permission) => permissions.includes(permission);
}
