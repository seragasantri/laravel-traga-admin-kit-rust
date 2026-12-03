import { Form, usePage } from '@inertiajs/react';
import { Lock, Mail, UserRound } from 'lucide-react';

import { Button, ButtonLink } from '@/components/ui/Button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/Card';
import { MultiCombobox, toOptions } from '@/components/ui/Combobox';
import { Field, Input } from '@/components/ui/Input';
import type { User } from '@/types';

interface Props {
    user?: User;
    roles: string[];
    assigned?: string[];
}

export default function UserForm({ user, roles, assigned = [] }: Props) {
    const editingSelf = user !== undefined && usePage().props.auth.user?.id === user.id;

    return (
        <Form
            action={user ? `/users/${user.id}` : '/users'}
            method={user ? 'put' : 'post'}
            resetOnError={['password', 'password_confirmation']}
            className="grid gap-6"
        >
            {({ errors, processing }) => (
                <>
                    <Card>
                        <CardHeader title="Profile" description="The user's name and the email they log in with." />
                        <CardContent className="grid gap-5 sm:grid-cols-2">
                            <Field label="Name" htmlFor="name" error={errors.name}>
                                <Input
                                    id="name"
                                    name="name"
                                    icon={<UserRound />}
                                    defaultValue={user?.name}
                                    maxLength={255}
                                    required
                                    autoFocus
                                />
                            </Field>
                            <Field label="Email" htmlFor="email" error={errors.email}>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    icon={<Mail />}
                                    defaultValue={user?.email}
                                    required
                                />
                            </Field>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader
                            title="Password"
                            description={
                                user
                                    ? 'Leave both fields blank to keep the current password.'
                                    : 'At least 8 characters.'
                            }
                        />
                        <CardContent className="grid gap-5 sm:grid-cols-2">
                            <Field label="Password" htmlFor="password" error={errors.password}>
                                <Input
                                    id="password"
                                    type="password"
                                    name="password"
                                    icon={<Lock />}
                                    autoComplete="new-password"
                                    required={!user}
                                />
                            </Field>
                            <Field
                                label="Confirm password"
                                htmlFor="password_confirmation"
                                error={errors.password_confirmation}
                            >
                                <Input
                                    id="password_confirmation"
                                    type="password"
                                    name="password_confirmation"
                                    icon={<Lock />}
                                    autoComplete="new-password"
                                    required={!user}
                                />
                            </Field>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader title="Roles" description="Roles decide what the user is allowed to do." />
                        <CardContent>
                            <Field
                                label="Roles"
                                htmlFor="roles"
                                error={errors.roles ?? firstError(errors, 'roles.')}
                                hint={editingSelf ? "You can't change your own roles." : undefined}
                            >
                                <MultiCombobox
                                    id="roles"
                                    name="roles"
                                    options={toOptions(roles)}
                                    defaultValue={assigned}
                                    placeholder="Choose roles"
                                    searchPlaceholder="Search roles…"
                                    emptyMessage="No roles match."
                                    disabled={editingSelf}
                                />
                            </Field>
                        </CardContent>
                        <CardFooter>
                            <ButtonLink href={user ? `/users/${user.id}` : '/users'} variant="secondary">
                                Cancel
                            </ButtonLink>
                            <Button type="submit" loading={processing}>
                                {user ? 'Save changes' : 'Create user'}
                            </Button>
                        </CardFooter>
                    </Card>
                </>
            )}
        </Form>
    );
}

function firstError(errors: Record<string, string>, prefix: string): string | undefined {
    return Object.entries(errors).find(([field]) => field.startsWith(prefix))?.[1];
}
