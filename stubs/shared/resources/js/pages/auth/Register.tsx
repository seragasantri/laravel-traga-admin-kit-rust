import { Form, Link } from '@inertiajs/react';
import { Lock, Mail, UserRound } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Input';
import AuthLayout from '@/layouts/AuthLayout';

export default function Register() {
    return (
        <AuthLayout title="Create an account" description="Get started in less than a minute.">
            <Form
                action="/register"
                method="post"
                resetOnError={['password', 'password_confirmation']}
                className="grid gap-5"
            >
                {({ errors, processing }) => (
                    <>
                        <Field label="Name" htmlFor="name" error={errors.name}>
                            <Input
                                id="name"
                                name="name"
                                icon={<UserRound />}
                                placeholder="Jane Cooper"
                                autoComplete="name"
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
                                placeholder="you@example.com"
                                autoComplete="username"
                                required
                            />
                        </Field>

                        <Field label="Password" htmlFor="password" error={errors.password}>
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

                        <Button type="submit" loading={processing} className="w-full">
                            Create account
                        </Button>

                        <p className="text-center text-sm text-slate-500">
                            Already registered?{' '}
                            <Link href="/login" className="font-medium text-brand-600 hover:text-brand-700">
                                Log in
                            </Link>
                        </p>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
