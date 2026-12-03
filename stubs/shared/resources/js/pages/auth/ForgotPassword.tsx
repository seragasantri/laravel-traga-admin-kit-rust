import { Form, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Mail } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Input';
import AuthLayout from '@/layouts/AuthLayout';

export default function ForgotPassword() {
    const { status } = usePage().props;

    return (
        <AuthLayout
            title="Forgot your password?"
            description="Enter your email and we'll send you a link to choose a new one."
            status={status}
        >
            <Form action="/forgot-password" method="post" className="grid gap-5">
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
                                required
                                autoFocus
                            />
                        </Field>

                        <Button type="submit" loading={processing} className="w-full">
                            Email reset link
                        </Button>

                        <Link
                            href="/login"
                            className="flex items-center justify-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
                        >
                            <ArrowLeft className="size-4" />
                            Back to log in
                        </Link>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
