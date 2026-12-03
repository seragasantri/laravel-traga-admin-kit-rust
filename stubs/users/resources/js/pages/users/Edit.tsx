import { PageHeader } from '@/components/PageHeader';
import UserForm from '@/components/users/UserForm';
import type { ManagedUser } from '@/components/users/UserForm';
import AppLayout from '@/layouts/AppLayout';

export default function Edit({ user }: { user: ManagedUser }) {
    return (
        <AppLayout
            title={`Edit ${user.name}`}
            breadcrumbs={[
                { label: 'Users', href: '/users' },
                { label: user.name, href: `/users/${user.id}` },
            ]}
        >
            <PageHeader title={`Edit ${user.name}`} description="Change the user's details, password, or access." />
            <UserForm user={user} />
        </AppLayout>
    );
}
