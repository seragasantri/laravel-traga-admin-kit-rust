import { router } from '@inertiajs/react';
import {
    BadgeCheck,
    CalendarDays,
    Clock,
    KeyRound,
    Mail,
    Pencil,
    ShieldCheck,
    Trash2,
    TriangleAlert,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';

import { PageHeader } from '@/components/PageHeader';
import { RoleBadges } from '@/components/RoleBadges';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { Skeleton } from '@/components/ui/Skeleton';
import AppLayout from '@/layouts/AppLayout';
import { formatDateTime, groupPermissions, titleCase } from '@/lib/utils';
import type { User } from '@/types';

interface Props {
    user: User;
    canUpdate: boolean;
    canDelete: boolean;
    access?: { roles: string[]; permissions: string[] };
}

export default function Show({ user, canUpdate, canDelete, access }: Props) {
    const [confirming, setConfirming] = useState(false);
    const [deleting, setDeleting] = useState(false);

    return (
        <AppLayout title={user.name} breadcrumbs={[{ label: 'Users', href: '/users' }]}>
            <PageHeader
                title="User details"
                actions={
                    <>
                        {canUpdate && (
                            <ButtonLink href={`/users/${user.id}/edit`} variant="secondary">
                                <Pencil />
                                Edit
                            </ButtonLink>
                        )}
                        {canDelete && (
                            <Button variant="danger-outline" onClick={() => setConfirming(true)}>
                                <Trash2 />
                                Delete
                            </Button>
                        )}
                    </>
                }
            />

            <Card className="overflow-hidden">
                <div className="h-24 bg-linear-to-r from-brand-600 via-brand-500 to-sky-400" />
                <CardContent className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end">
                    <Avatar name={user.name} size="xl" />
                    <div className="grid flex-1 gap-1">
                        <h2 className="text-xl font-semibold text-slate-900">{user.name}</h2>
                        <p className="flex items-center gap-1.5 text-sm text-slate-500">
                            <Mail className="size-4" />
                            {user.email}
                        </p>
                    </div>
                    {user.email_verified_at ? (
                        <Badge tone="green">
                            <BadgeCheck />
                            Verified
                        </Badge>
                    ) : (
                        <Badge tone="amber">
                            <Clock />
                            Unverified
                        </Badge>
                    )}
                </CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-3">
                <Card>
                    <CardHeader title="Account" description="When this account was created and changed." />
                    <CardContent className="grid gap-4">
                        <Detail icon={<CalendarDays />} label="Joined" value={formatDateTime(user.created_at)} />
                        <Detail icon={<Clock />} label="Last updated" value={formatDateTime(user.updated_at)} />
                        <Detail
                            icon={<BadgeCheck />}
                            label="Email verified"
                            value={user.email_verified_at ? formatDateTime(user.email_verified_at) : 'Not yet'}
                        />
                    </CardContent>
                </Card>

                <Card className="lg:col-span-2">
                    <CardHeader title="Access" description="Roles and everything they allow." />
                    <CardContent className="grid gap-6">
                        <div className="grid gap-2">
                            <p className="flex items-center gap-2 text-sm font-medium text-slate-700">
                                <ShieldCheck className="size-4 text-brand-600" />
                                Roles
                            </p>
                            {access ? <RoleBadges roles={access.roles} /> : <Skeleton className="h-5 w-40" />}
                        </div>

                        <div className="grid gap-3">
                            <p className="flex items-center gap-2 text-sm font-medium text-slate-700">
                                <KeyRound className="size-4 text-brand-600" />
                                Permissions
                            </p>
                            {!access && (
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {Array.from({ length: 4 }, (_, index) => (
                                        <Skeleton key={index} className="h-20 rounded-xl" />
                                    ))}
                                </div>
                            )}
                            {access?.permissions.length === 0 && (
                                <p className="text-sm text-slate-500">This user has no permissions.</p>
                            )}
                            {access && access.permissions.length > 0 && (
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {groupPermissions(access.permissions).map(([group, names]) => (
                                        <div
                                            key={group}
                                            className="rounded-xl border border-slate-100 bg-slate-50/60 p-3"
                                        >
                                            <p className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                                                {titleCase(group)}
                                            </p>
                                            <div className="flex flex-wrap gap-1.5">
                                                {names.map((name) => (
                                                    <Badge key={name} tone="brand">
                                                        {name.slice(name.indexOf('.') + 1)}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <ConfirmDialog
                open={confirming}
                onClose={() => setConfirming(false)}
                onConfirm={() =>
                    router.delete(`/users/${user.id}`, {
                        onStart: () => setDeleting(true),
                        onFinish: () => setDeleting(false),
                    })
                }
                processing={deleting}
                icon={<TriangleAlert />}
                title={`Delete ${user.name}?`}
                description="Their account and role assignments will be removed. This can't be undone."
                confirmLabel="Delete user"
            />
        </AppLayout>
    );
}

function Detail({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
    return (
        <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 [&_svg]:size-4">
                {icon}
            </span>
            <div className="grid gap-0.5">
                <p className="text-xs font-medium text-slate-500">{label}</p>
                <p className="text-sm text-slate-900">{value}</p>
            </div>
        </div>
    );
}
