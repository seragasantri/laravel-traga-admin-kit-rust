import { PageHeader } from '@/components/PageHeader';
import UserForm from '@/components/users/UserForm';
import AppLayout from '@/layouts/AppLayout';
import type { User } from '@/types';

export default function Edit({ user, roles, assigned }: { user: User; roles: string[]; assigned: string[] }) {
    return (
        <AppLayout
            title={`Edit ${user.name}`}
            breadcrumbs={[
                { label: 'Users', href: '/users' },
                { label: user.name, href: `/users/${user.id}` },
            ]}
        >
            <PageHeader title={`Edit ${user.name}`} description="Change the user's details, password, or roles." />
            <UserForm user={user} roles={roles} assigned={assigned} />
        </AppLayout>
    );
}
