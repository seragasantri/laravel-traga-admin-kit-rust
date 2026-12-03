import { PageHeader } from '@/components/PageHeader';
import UserForm from '@/components/users/UserForm';
import AppLayout from '@/layouts/AppLayout';

export default function Create() {
    return (
        <AppLayout title="New user" breadcrumbs={[{ label: 'Users', href: '/users' }]}>
            <PageHeader title="New user" description="Create an account and decide whether it can manage users." />
            <UserForm />
        </AppLayout>
    );
}
