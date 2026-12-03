import { createColumnHelper } from '@tanstack/react-table';
import { Plus, ShieldCheck } from 'lucide-react';

import { DataTable, useServerTable } from '@/components/DataTable';
import type { TableFeatures } from '@/components/DataTable';
import { PageHeader } from '@/components/PageHeader';
import { RowActions } from '@/components/RowActions';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { useCan } from '@/hooks/useCan';
import AppLayout from '@/layouts/AppLayout';
import { formatDate } from '@/lib/utils';
import type { Paginator, RoleRow, TableFilters } from '@/types';

interface Props {
    roles?: Paginator<RoleRow>;
    filters: TableFilters & { search: string | null };
}

const column = createColumnHelper<TableFeatures, RoleRow>();

const columns = column.columns([
    column.accessor('name', {
        header: 'Role',
        cell: ({ row }) => (
            <span className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                    <ShieldCheck className="size-4" />
                </span>
                <span className="font-medium text-slate-900">{row.original.name}</span>
                {row.original.protected && <Badge tone="brand">Built-in</Badge>}
            </span>
        ),
    }),
    column.accessor('permissions_count', {
        header: 'Permissions',
        enableSorting: false,
        cell: (info) => (
            <Badge>
                {info.getValue()} {info.getValue() === 1 ? 'permission' : 'permissions'}
            </Badge>
        ),
    }),
    column.accessor('created_at', { header: 'Created', cell: (info) => formatDate(info.getValue()) }),
    column.display({
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => <Actions role={row.original} />,
    }),
]);

export default function Index({ roles, filters }: Props) {
    const table = useServerTable('roles', filters);
    const can = useCan();

    return (
        <AppLayout title="Roles">
            <PageHeader
                title="Roles"
                description="Bundle permissions into roles, then give roles to users."
                actions={
                    can('roles.create') && (
                        <ButtonLink href="/roles/create">
                            <Plus />
                            New role
                        </ButtonLink>
                    )
                }
            />

            <DataTable table={table} data={roles} columns={columns} search="Search roles…" empty="No roles yet." />
        </AppLayout>
    );
}

function Actions({ role }: { role: RoleRow }) {
    const can = useCan();

    return (
        <RowActions
            name={role.name}
            url={`/roles/${role.id}`}
            canUpdate={can('roles.update')}
            canDelete={can('roles.delete')}
            locked={role.protected ? 'The admin role always has every permission.' : undefined}
            deleteDescription="Users with this role lose its permissions. This can't be undone."
        />
    );
}
