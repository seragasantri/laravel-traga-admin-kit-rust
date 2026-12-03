import { Form, usePage } from '@inertiajs/react';
import { Lock, Mail, ShieldCheck, UserRound } from 'lucide-react';

import { Button, ButtonLink } from '@/components/ui/Button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/Card';
import { Field, Input } from '@/components/ui/Input';
import type { User } from '@/types';

export interface ManagedUser extends User {
    is_admin: boolean;
}

export default function UserForm({ user }: { user?: ManagedUser }) {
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
                        <CardHeader title="Access" description="Administrators can manage every user." />
                        <CardContent>
                            <label className="flex cursor-pointer items-center justify-between gap-6 rounded-xl border border-slate-200 p-4 has-checked:border-brand-300 has-checked:bg-brand-50/50">
                                <span className="flex items-center gap-3">
                                    <span className="flex size-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                                        <ShieldCheck className="size-5" />
                                    </span>
                                    <span className="grid gap-0.5">
                                        <span className="text-sm font-medium text-slate-900">Administrator</span>
                                        <span className="text-sm text-slate-500">
                                            {editingSelf
                                                ? "You can't change your own access."
                                                : 'Can view, create, edit, and delete users.'}
                                        </span>
                                    </span>
                                </span>
                                <input
                                    type="checkbox"
                                    name="is_admin"
                                    value="1"
                                    role="switch"
                                    defaultChecked={user?.is_admin}
                                    disabled={editingSelf}
                                    className="peer sr-only"
                                />
                                <span
                                    aria-hidden="true"
                                    className="relative h-6 w-11 shrink-0 rounded-full bg-slate-200 transition peer-checked:bg-brand-600 peer-focus-visible:ring-4 peer-focus-visible:ring-brand-100 peer-disabled:opacity-50 after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5"
                                />
                            </label>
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
