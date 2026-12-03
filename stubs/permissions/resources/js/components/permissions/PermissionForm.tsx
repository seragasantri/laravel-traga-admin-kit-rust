import { Form } from '@inertiajs/react';
import { KeyRound } from 'lucide-react';

import { Button, ButtonLink } from '@/components/ui/Button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/Card';
import { Field, Input } from '@/components/ui/Input';
import type { Permission } from '@/types';

export default function PermissionForm({ permission }: { permission?: Permission }) {
    return (
        <Form
            action={permission ? `/permissions/${permission.id}` : '/permissions'}
            method={permission ? 'put' : 'post'}
        >
            {({ errors, processing }) => (
                <Card>
                    <CardHeader
                        title="Permission"
                        description={
                            permission
                                ? 'Renaming a permission keeps it on every role that has it.'
                                : 'New permissions are given to the admin role straight away.'
                        }
                    />
                    <CardContent>
                        <Field
                            label="Name"
                            htmlFor="name"
                            error={errors.name}
                            hint="Write it as group.action, such as posts.publish."
                            className="max-w-md"
                        >
                            <Input
                                id="name"
                                name="name"
                                icon={<KeyRound />}
                                defaultValue={permission?.name}
                                placeholder="posts.publish"
                                maxLength={255}
                                required
                                autoFocus
                            />
                        </Field>
                    </CardContent>
                    <CardFooter>
                        <ButtonLink href="/permissions" variant="secondary">
                            Cancel
                        </ButtonLink>
                        <Button type="submit" loading={processing}>
                            {permission ? 'Save changes' : 'Create permission'}
                        </Button>
                    </CardFooter>
                </Card>
            )}
        </Form>
    );
}
