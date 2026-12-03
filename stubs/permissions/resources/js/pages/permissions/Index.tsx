import { createColumnHelper } from '@tanstack/react-table';
import { KeyRound, Plus } from 'lucide-react';

import { DataTable, useServerTable } from '@/components/DataTable';
import type { TableFeatures } from '@/components/DataTable';
import { PageHeader } from '@/components/PageHeader';
import { RowActions } from '@/components/RowActions';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { useCan } from '@/hooks/useCan';
import AppLayout from '@/layouts/AppLayout';
import { formatDate, titleCase } from '@/lib/utils';
import type { Paginator, PermissionRow, TableFilters } from '@/types';

interface Props {
    permissions?: Paginator<PermissionRow>;
    filters: TableFilters & { search: string | null };
}

const column = createColumnHelper<TableFeatures, PermissionRow>();

const columns = column.columns([
    column.accessor('name', {
        header: 'Permission',
        cell: ({ row }) => (
            <span className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                    <KeyRound className="size-4" />
                </span>
                <span className="font-mono text-xs font-medium text-slate-900">{row.original.name}</span>
                {row.original.protected && <Badge tone="brand">Built-in</Badge>}
            </span>
        ),
    }),
    column.display({
        id: 'group',
        header: 'Group',
        cell: ({ row }) => {
            const name = row.original.name;

            return <Badge>{titleCase(name.includes('.') ? name.slice(0, name.indexOf('.')) : 'other')}</Badge>;
        },
    }),
    column.accessor('roles_count', {
        header: 'Roles',
        enableSorting: false,
        cell: (info) => `${info.getValue()} ${info.getValue() === 1 ? 'role' : 'roles'}`,
    }),
    column.accessor('created_at', { header: 'Created', cell: (info) => formatDate(info.getValue()) }),
    column.display({
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => <Actions permission={row.original} />,
    }),
]);

export default function Index({ permissions, filters }: Props) {
    const table = useServerTable('permissions', filters);
    const can = useCan();

    return (
        <AppLayout title="Permissions">
            <PageHeader
                title="Permissions"
                description="The individual actions roles can allow, such as users.create."
                actions={
                    can('permissions.create') && (
                        <ButtonLink href="/permissions/create">
                            <Plus />
                            New permission
                        </ButtonLink>
                    )
                }
            />

            <DataTable
                table={table}
                data={permissions}
                columns={columns}
                search="Search permissions…"
                empty="No permissions yet."
            />
        </AppLayout>
    );
}

function Actions({ permission }: { permission: PermissionRow }) {
    const can = useCan();

    return (
        <RowActions
            name={permission.name}
            url={`/permissions/${permission.id}`}
            canUpdate={can('permissions.update')}
            canDelete={can('permissions.delete')}
            locked={permission.protected ? 'The admin pages rely on built-in permissions.' : undefined}
            deleteDescription="Every role loses this permission. This can't be undone."
        />
    );
}
