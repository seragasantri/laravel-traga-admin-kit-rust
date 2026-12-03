import { PageHeader } from '@/components/PageHeader';
import RoleForm from '@/components/roles/RoleForm';
import AppLayout from '@/layouts/AppLayout';
import type { Role } from '@/types';

export default function Edit({
    role,
    permissions,
    assigned,
}: {
    role: Role;
    permissions: string[];
    assigned: string[];
}) {
    return (
        <AppLayout title={`Edit ${role.name}`} breadcrumbs={[{ label: 'Roles', href: '/roles' }]}>
            <PageHeader title={`Edit ${role.name}`} description="Rename the role or change its permissions." />
            <RoleForm role={role} permissions={permissions} assigned={assigned} />
        </AppLayout>
    );
}
