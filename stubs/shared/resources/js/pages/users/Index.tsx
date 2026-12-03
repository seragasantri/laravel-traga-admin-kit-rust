import { Link, router, usePage } from '@inertiajs/react';
import { createColumnHelper } from '@tanstack/react-table';
import { BadgeCheck, Clock, Eye, MoreHorizontal, Pencil, Plus, Trash2, TriangleAlert } from 'lucide-react';
import { useState } from 'react';

import { DataTable, useServerTable } from '@/components/DataTable';
import type { TableFeatures } from '@/components/DataTable';
import { PageHeader } from '@/components/PageHeader';
import { RoleBadges } from '@/components/RoleBadges';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink, buttonClass } from '@/components/ui/Button';
import { Combobox, toOptions } from '@/components/ui/Combobox';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { DropdownButton, DropdownLink, DropdownSeparator, Dropdown } from '@/components/ui/Dropdown';
import { useCan } from '@/hooks/useCan';
import AppLayout from '@/layouts/AppLayout';
import { formatDate } from '@/lib/utils';
import type { Paginator, TableFilters, UserRow } from '@/types';

interface Filters extends TableFilters {
    search: string | null;
    role: string | null;
}

interface Props {
    users?: Paginator<UserRow>;
    filters: Filters;
    roles: string[];
}

const column = createColumnHelper<TableFeatures, UserRow>();

const columns = column.columns([
    column.accessor('name', {
        header: 'Name',
        cell: ({ row }) => (
            <Link href={`/users/${row.original.id}`} className="group flex items-center gap-3">
                <Avatar name={row.original.name} />
                <span className="font-medium text-slate-900 group-hover:text-brand-700">{row.original.name}</span>
            </Link>
        ),
    }),
    column.accessor('email', { header: 'Email' }),
    column.accessor('roles', {
        header: 'Roles',
        enableSorting: false,
        cell: (info) => <RoleBadges roles={info.getValue()} />,
    }),
    column.accessor('email_verified_at', {
        header: 'Status',
        enableSorting: false,
        cell: (info) =>
            info.getValue() ? (
                <Badge tone="green">
                    <BadgeCheck />
                    Verified
                </Badge>
            ) : (
                <Badge tone="amber">
                    <Clock />
                    Unverified
                </Badge>
            ),
    }),
    column.accessor('created_at', { header: 'Joined', cell: (info) => formatDate(info.getValue()) }),
    column.display({
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => <RowActions user={row.original} />,
    }),
]);

export default function Index({ users, filters, roles }: Props) {
    const table = useServerTable('users', filters);
    const can = useCan();

    return (
        <AppLayout title="Users">
            <PageHeader
                title="Users"
                description="Everyone with an account, their roles, and their status."
                actions={
                    can('users.create') && (
                        <ButtonLink href="/users/create">
                            <Plus />
                            New user
                        </ButtonLink>
                    )
                }
            />

            <DataTable
                table={table}
                data={users}
                columns={columns}
                search="Search by name or email…"
                empty="No users yet."
                toolbar={
                    <Combobox
                        options={toOptions(roles)}
                        value={filters.role}
                        onChange={(role) => table.update({ role })}
                        placeholder="All roles"
                        searchPlaceholder="Search roles…"
                        clearable
                        className="w-48"
                    />
                }
            />
        </AppLayout>
    );
}

function RowActions({ user }: { user: UserRow }) {
    const can = useCan();
    const self = usePage().props.auth.user?.id === user.id;
    const [confirming, setConfirming] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const destroy = () =>
        router.delete(`/users/${user.id}`, {
            preserveScroll: true,
            onStart: () => setDeleting(true),
            onFinish: () => {
                setDeleting(false);
                setConfirming(false);
            },
        });

    return (
        <div className="flex justify-end">
            <Dropdown
                label={`Actions for ${user.name}`}
                trigger={<MoreHorizontal className="size-4" />}
                triggerClassName={buttonClass({ variant: 'ghost', size: 'icon' })}
            >
                <DropdownLink href={`/users/${user.id}`}>
                    <Eye />
                    View
                </DropdownLink>
                {can('users.update') && (
                    <DropdownLink href={`/users/${user.id}/edit`}>
                        <Pencil />
                        Edit
                    </DropdownLink>
                )}
                {can('users.delete') && !self && (
                    <>
                        <DropdownSeparator />
                        <DropdownButton tone="danger" onClick={() => setConfirming(true)}>
                            <Trash2 />
                            Delete
                        </DropdownButton>
                    </>
                )}
            </Dropdown>

            <ConfirmDialog
                open={confirming}
                onClose={() => setConfirming(false)}
                onConfirm={destroy}
                processing={deleting}
                icon={<TriangleAlert />}
                title={`Delete ${user.name}?`}
                description="Their account and role assignments will be removed. This can't be undone."
                confirmLabel="Delete user"
            />
        </div>
    );
}
