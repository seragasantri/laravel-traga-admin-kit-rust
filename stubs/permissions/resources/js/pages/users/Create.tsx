import { PageHeader } from '@/components/PageHeader';
import UserForm from '@/components/users/UserForm';
import AppLayout from '@/layouts/AppLayout';

export default function Create({ roles }: { roles: string[] }) {
    return (
        <AppLayout title="New user" breadcrumbs={[{ label: 'Users', href: '/users' }]}>
            <PageHeader title="New user" description="Create an account and choose what it can do." />
            <UserForm roles={roles} />
        </AppLayout>
    );
}
