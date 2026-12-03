import { Form } from '@inertiajs/react';
import { Lock, Mail } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Input';
import AuthLayout from '@/layouts/AuthLayout';

export default function ResetPassword({ token, email }: { token: string; email: string }) {
    return (
        <AuthLayout title="Choose a new password" description="Pick a strong password you don't use anywhere else.">
            <Form
                action="/reset-password"
                method="post"
                resetOnError={['password', 'password_confirmation']}
                className="grid gap-5"
            >
                {({ errors, processing }) => (
                    <>
                        <input type="hidden" name="token" value={token} />

                        <Field label="Email" htmlFor="email" error={errors.email}>
                            <Input
                                id="email"
                                type="email"
                                name="email"
                                icon={<Mail />}
                                defaultValue={email}
                                autoComplete="username"
                                required
                            />
                        </Field>

                        <Field label="New password" htmlFor="password" error={errors.password}>
                            <Input
                                id="password"
                                type="password"
                                name="password"
                                icon={<Lock />}
                                autoComplete="new-password"
                                required
                                autoFocus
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
                            Reset password
                        </Button>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
