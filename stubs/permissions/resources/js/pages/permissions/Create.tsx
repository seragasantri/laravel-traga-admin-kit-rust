import { PageHeader } from '@/components/PageHeader';
import PermissionForm from '@/components/permissions/PermissionForm';
import AppLayout from '@/layouts/AppLayout';

export default function Create() {
    return (
        <AppLayout title="New permission" breadcrumbs={[{ label: 'Permissions', href: '/permissions' }]}>
            <PageHeader title="New permission" description="Add an action that roles can allow." />
            <PermissionForm />
        </AppLayout>
    );
}
