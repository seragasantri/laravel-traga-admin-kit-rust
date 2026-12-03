import { PageHeader } from '@/components/PageHeader';
import PermissionForm from '@/components/permissions/PermissionForm';
import AppLayout from '@/layouts/AppLayout';
import type { Permission } from '@/types';

export default function Edit({ permission }: { permission: Permission }) {
    return (
        <AppLayout title={`Edit ${permission.name}`} breadcrumbs={[{ label: 'Permissions', href: '/permissions' }]}>
            <PageHeader title={`Edit ${permission.name}`} />
            <PermissionForm permission={permission} />
        </AppLayout>
    );
}
