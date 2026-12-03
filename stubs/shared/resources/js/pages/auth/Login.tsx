import { Form, Link, usePage } from '@inertiajs/react';
import { Lock, Mail } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Checkbox, Field, Input } from '@/components/ui/Input';
import AuthLayout from '@/layouts/AuthLayout';

export default function Login() {
    const { status } = usePage().props;

    return (
        <AuthLayout title="Welcome back" description="Log in to your account to continue." status={status}>
            <Form action="/login" method="post" resetOnError={['password']} className="grid gap-5">
                {({ errors, processing }) => (
                    <>
                        <Field label="Email" htmlFor="email" error={errors.email}>
                            <Input
                                id="email"
                                type="email"
                                name="email"
                                icon={<Mail />}
                                placeholder="you@example.com"
                                autoComplete="username"
                                aria-invalid={errors.email ? true : undefined}
                                required
                                autoFocus
                            />
                        </Field>

                        <Field
                            label={
                                <span className="flex items-center justify-between">
                                    Password
                                    <Link
                                        href="/forgot-password"
                                        className="text-sm font-medium text-brand-600 hover:text-brand-700"
                                    >
                                        Forgot password?
                                    </Link>
                                </span>
                            }
                            htmlFor="password"
                            error={errors.password}
                        >
                            <Input
                                id="password"
                                type="password"
                                name="password"
                                icon={<Lock />}
                                placeholder="••••••••"
                                autoComplete="current-password"
                                required
                            />
                        </Field>

                        <Checkbox name="remember" value="1" label="Remember me" />

                        <Button type="submit" loading={processing} className="w-full">
                            Log in
                        </Button>

                        <p className="text-center text-sm text-slate-500">
                            Don't have an account?{' '}
                            <Link href="/register" className="font-medium text-brand-600 hover:text-brand-700">
                                Create one
                            </Link>
                        </p>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
