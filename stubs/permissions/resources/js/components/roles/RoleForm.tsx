import { Form } from '@inertiajs/react';
import { Search, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/Card';
import { Field, Input } from '@/components/ui/Input';
import { cn, groupPermissions, titleCase } from '@/lib/utils';
import type { Role } from '@/types';

interface Props {
    role?: Role;
    permissions: string[];
    assigned?: string[];
}

export default function RoleForm({ role, permissions, assigned = [] }: Props) {
    const [selected, setSelected] = useState(() => new Set(assigned));
    const [search, setSearch] = useState('');

    const visible = permissions.filter((name) => name.toLowerCase().includes(search.trim().toLowerCase()));

    const toggle = (names: string[], on: boolean) =>
        setSelected((current) => {
            const next = new Set(current);
            names.forEach((name) => (on ? next.add(name) : next.delete(name)));

            return next;
        });

    return (
        <Form action={role ? `/roles/${role.id}` : '/roles'} method={role ? 'put' : 'post'} className="grid gap-6">
            {({ errors, processing }) => (
                <>
                    {[...selected].map((name) => (
                        <input key={name} type="hidden" name="permissions[]" value={name} />
                    ))}

                    <Card>
                        <CardHeader title="Role" description="A short name such as editor or support." />
                        <CardContent>
                            <Field label="Name" htmlFor="name" error={errors.name} className="max-w-md">
                                <Input
                                    id="name"
                                    name="name"
                                    icon={<ShieldCheck />}
                                    defaultValue={role?.name}
                                    maxLength={255}
                                    required
                                    autoFocus
                                />
                            </Field>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader
                            title="Permissions"
                            description="Everything people with this role may do."
                            actions={
                                <Badge tone="brand">
                                    {selected.size} of {permissions.length} selected
                                </Badge>
                            }
                        />
                        <CardContent className="grid gap-5">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                                <Input
                                    type="search"
                                    icon={<Search />}
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Search permissions…"
                                    aria-label="Search permissions"
                                    className="sm:max-w-xs"
                                />
                                <div className="flex gap-2 sm:ml-auto">
                                    <Button variant="secondary" size="sm" onClick={() => toggle(visible, true)}>
                                        Select all
                                    </Button>
                                    <Button variant="ghost" size="sm" onClick={() => toggle(visible, false)}>
                                        Clear
                                    </Button>
                                </div>
                            </div>

                            {(errors.permissions ||
                                Object.keys(errors).some((field) => field.startsWith('permissions.'))) && (
                                <p className="text-sm text-red-600">
                                    {errors.permissions ?? 'One of the chosen permissions no longer exists.'}
                                </p>
                            )}

                            {visible.length === 0 && (
                                <p className="py-6 text-center text-sm text-slate-500">
                                    No permissions match your search.
                                </p>
                            )}

                            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                {groupPermissions(visible).map(([group, names]) => {
                                    const count = names.filter((name) => selected.has(name)).length;

                                    return (
                                        <fieldset key={group} className="rounded-xl border border-slate-200 p-4">
                                            <legend className="sr-only">{titleCase(group)}</legend>
                                            <label className="mb-3 flex cursor-pointer items-center justify-between gap-3 border-b border-slate-100 pb-3">
                                                <span className="text-sm font-semibold text-slate-900">
                                                    {titleCase(group)}
                                                </span>
                                                <input
                                                    type="checkbox"
                                                    aria-label={`All ${group} permissions`}
                                                    checked={count === names.length}
                                                    ref={(input) => {
                                                        if (input)
                                                            input.indeterminate = count > 0 && count < names.length;
                                                    }}
                                                    onChange={(event) => toggle(names, event.target.checked)}
                                                    className="size-4 cursor-pointer rounded border-slate-300 accent-brand-600"
                                                />
                                            </label>
                                            <div className="grid gap-2">
                                                {names.map((name) => (
                                                    <label
                                                        key={name}
                                                        className={cn(
                                                            'flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-sm transition hover:bg-slate-50',
                                                            selected.has(name) ? 'text-slate-900' : 'text-slate-600',
                                                        )}
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={selected.has(name)}
                                                            onChange={(event) => toggle([name], event.target.checked)}
                                                            className="size-4 cursor-pointer rounded border-slate-300 accent-brand-600"
                                                        />
                                                        <span className="font-mono text-xs">{name}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </fieldset>
                                    );
                                })}
                            </div>
                        </CardContent>
                        <CardFooter>
                            <ButtonLink href="/roles" variant="secondary">
                                Cancel
                            </ButtonLink>
                            <Button type="submit" loading={processing}>
                                {role ? 'Save changes' : 'Create role'}
                            </Button>
                        </CardFooter>
                    </Card>
                </>
            )}
        </Form>
    );
}
