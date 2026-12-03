import { Form, usePage } from '@inertiajs/react';
import { Lock, Mail, TriangleAlert, UserRound } from 'lucide-react';
import { useState } from 'react';

import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { Field, Input } from '@/components/ui/Input';
import { PageHeader } from '@/components/PageHeader';
import AppLayout from '@/layouts/AppLayout';
import { formatDate } from '@/lib/utils';

export default function Edit() {
    const { auth } = usePage().props;
    const user = auth.user;

    if (!user) {
        return null;
    }

    return (
        <AppLayout title="Profile">
            <PageHeader title="Profile" description="Manage your account details and security." />

            <div className="grid gap-6 lg:grid-cols-3">
                <Card className="h-fit">
                    <CardContent className="flex flex-col items-center gap-3 text-center">
                        <Avatar name={user.name} size="lg" />
                        <div className="grid gap-0.5">
                            <p className="font-semibold text-slate-900">{user.name}</p>
                            <p className="text-sm text-slate-500">{user.email}</p>
                        </div>
                        <div className="flex flex-wrap justify-center gap-1.5">
                            {auth.roles.map((role) => (
                                <Badge key={role} tone="brand">
                                    {role}
                                </Badge>
                            ))}
                        </div>
                        <p className="text-xs text-slate-400">Member since {formatDate(user.created_at)}</p>
                    </CardContent>
                </Card>

                <div className="grid gap-6 lg:col-span-2">
                    <ProfileForm name={user.name} email={user.email} />
                    <PasswordForm />
                    <DeleteAccount />
                </div>
            </div>
        </AppLayout>
    );
}

function ProfileForm({ name, email }: { name: string; email: string }) {
    return (
        <Card>
            <CardHeader title="Profile information" description="Update your name and email address." />
            <Form action="/profile" method="put" options={{ preserveScroll: true }}>
                {({ errors, processing }) => (
                    <>
                        <CardContent className="grid gap-5 sm:grid-cols-2">
                            <Field label="Name" htmlFor="name" error={errors.name}>
                                <Input
                                    id="name"
                                    name="name"
                                    icon={<UserRound />}
                                    defaultValue={name}
                                    maxLength={255}
                                    required
                                />
                            </Field>
                            <Field label="Email" htmlFor="email" error={errors.email}>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    icon={<Mail />}
                                    defaultValue={email}
                                    required
                                />
                            </Field>
                        </CardContent>
                        <CardFooter>
                            <Button type="submit" loading={processing}>
                                Save changes
                            </Button>
                        </CardFooter>
                    </>
                )}
            </Form>
        </Card>
    );
}

function PasswordForm() {
    return (
        <Card>
            <CardHeader title="Update password" description="Use a long, random password to keep your account safe." />
            <Form
                action="/profile/password"
                method="put"
                options={{ preserveScroll: true }}
                resetOnSuccess
                resetOnError={['current_password', 'password', 'password_confirmation']}
            >
                {({ errors, processing }) => (
                    <>
                        <CardContent className="grid gap-5">
                            <Field label="Current password" htmlFor="current_password" error={errors.current_password}>
                                <Input
                                    id="current_password"
                                    type="password"
                                    name="current_password"
                                    icon={<Lock />}
                                    autoComplete="current-password"
                                    required
                                />
                            </Field>
                            <div className="grid gap-5 sm:grid-cols-2">
                                <Field label="New password" htmlFor="password" error={errors.password}>
                                    <Input
                                        id="password"
                                        type="password"
                                        name="password"
                                        icon={<Lock />}
                                        autoComplete="new-password"
                                        required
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
                                        required
                                    />
                                </Field>
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button type="submit" loading={processing}>
                                Update password
                            </Button>
                        </CardFooter>
                    </>
                )}
            </Form>
        </Card>
    );
}

function DeleteAccount() {
    const [open, setOpen] = useState(false);

    return (
        <Card className="border-red-100">
            <CardHeader
                title="Delete account"
                description="Permanently delete your account and everything that belongs to it."
            />
            <CardFooter className="justify-start border-red-50 bg-red-50/40">
                <Button variant="danger-outline" onClick={() => setOpen(true)}>
                    Delete account
                </Button>
            </CardFooter>

            <Dialog
                open={open}
                onClose={() => setOpen(false)}
                icon={<TriangleAlert />}
                title="Delete your account?"
                description="This can't be undone. Enter your password to confirm."
            >
                <Form action="/profile" method="delete" resetOnError className="mt-5 grid gap-5">
                    {({ errors, processing }) => (
                        <>
                            <Field label="Password" htmlFor="delete_password" error={errors.password}>
                                <Input
                                    id="delete_password"
                                    type="password"
                                    name="password"
                                    icon={<Lock />}
                                    autoComplete="current-password"
                                    required
                                />
                            </Field>
                            <div className="flex justify-end gap-3">
                                <Button variant="secondary" onClick={() => setOpen(false)} data-dismiss>
                                    Cancel
                                </Button>
                                <Button type="submit" variant="danger" loading={processing}>
                                    Delete account
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </Dialog>
        </Card>
    );
}
