import { PageHeader } from '@/components/PageHeader';
import RoleForm from '@/components/roles/RoleForm';
import AppLayout from '@/layouts/AppLayout';

export default function Create({ permissions }: { permissions: string[] }) {
    return (
        <AppLayout title="New role" breadcrumbs={[{ label: 'Roles', href: '/roles' }]}>
            <PageHeader title="New role" description="Group permissions under a name you can give to users." />
            <RoleForm permissions={permissions} />
        </AppLayout>
    );
}
