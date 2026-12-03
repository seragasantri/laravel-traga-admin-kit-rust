import { Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BadgeCheck,
    KeyRound,
    ShieldCheck,
    Sparkles,
    TrendingUp,
    UserPlus,
    UserRound,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { Avatar } from '@/components/ui/Avatar';
import { buttonClass } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import AppLayout from '@/layouts/AppLayout';
import { timeAgo } from '@/lib/utils';
import type { User } from '@/types';

interface Stat {
    key: string;
    label: string;
    value: number;
}

interface Overview {
    stats: Stat[];
    signups: { date: string; count: number }[];
    recent: User[];
}

const icons: Record<string, LucideIcon> = {
    users: Users,
    new_users: UserPlus,
    roles: ShieldCheck,
    permissions: KeyRound,
    admins: ShieldCheck,
    verified: BadgeCheck,
};

const SKELETON_BARS = [40, 65, 30, 80, 55, 70, 45, 90, 35, 60, 75, 50, 85, 40];

const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'short' });
const day = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });

export default function Dashboard({ overview }: { overview?: Overview | null }) {
    const { auth } = usePage().props;
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

    return (
        <AppLayout title="Dashboard">
            <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-brand-600 via-brand-700 to-brand-900 p-6 text-white shadow-lg shadow-brand-700/20 sm:p-8">
                <div
                    aria-hidden="true"
                    className="absolute -top-20 -right-16 size-72 rounded-full bg-white/10 blur-2xl"
                />
                <div
                    aria-hidden="true"
                    className="absolute right-24 -bottom-24 size-56 rounded-full bg-sky-300/20 blur-2xl"
                />
                <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="grid gap-2">
                        <p className="flex items-center gap-2 text-sm font-medium text-brand-100">
                            <Sparkles className="size-4" />
                            {new Intl.DateTimeFormat(undefined, { dateStyle: 'full' }).format(new Date())}
                        </p>
                        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                            {greeting}, {auth.user?.name.split(' ')[0]}
                        </h1>
                        <p className="max-w-xl text-sm text-brand-100">
                            Here's what's happening in your workspace today.
                        </p>
                    </div>
                    <Link
                        href="/profile"
                        className="inline-flex h-10 w-fit items-center gap-2 rounded-lg bg-white px-4 text-sm font-medium text-brand-700 shadow-sm transition hover:bg-brand-50"
                    >
                        <UserRound className="size-4" />
                        Your profile
                    </Link>
                </div>
            </div>

            {overview === undefined && <OverviewSkeleton />}
            {overview === null && <MemberWelcome />}
            {overview && (
                <>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {overview.stats.map((stat) => (
                            <StatCard key={stat.key} stat={stat} />
                        ))}
                    </div>

                    <div className="grid gap-6 xl:grid-cols-3">
                        <SignupChart signups={overview.signups} />
                        <RecentUsers users={overview.recent} />
                    </div>
                </>
            )}
        </AppLayout>
    );
}

function StatCard({ stat }: { stat: Stat }) {
    const Icon = icons[stat.key] ?? TrendingUp;

    return (
        <Card className="p-5">
            <div className="flex items-start justify-between gap-4">
                <div className="grid gap-1">
                    <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                    <p className="text-3xl font-semibold tracking-tight text-slate-900">
                        {new Intl.NumberFormat().format(stat.value)}
                    </p>
                </div>
                <span className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                    <Icon className="size-5" />
                </span>
            </div>
        </Card>
    );
}

function SignupChart({ signups }: { signups: Overview['signups'] }) {
    const max = Math.max(1, ...signups.map((signup) => signup.count));
    const total = signups.reduce((sum, signup) => sum + signup.count, 0);

    return (
        <Card className="xl:col-span-2">
            <CardHeader
                title="New users"
                description="Sign-ups over the last 14 days"
                actions={<span className="text-2xl font-semibold text-slate-900">{total}</span>}
            />
            <CardContent>
                <div className="flex h-56 items-end gap-1.5 sm:gap-2.5">
                    {signups.map((signup) => {
                        const date = new Date(`${signup.date}T00:00:00`);

                        return (
                            <div
                                key={signup.date}
                                className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
                            >
                                <span className="text-xs font-medium text-brand-700 opacity-0 transition group-hover:opacity-100">
                                    {signup.count}
                                </span>
                                <div
                                    title={`${day.format(date)}: ${signup.count}`}
                                    style={{ height: `${Math.max(4, (signup.count / max) * 100)}%` }}
                                    className="w-full rounded-t-md bg-linear-to-t from-brand-600 to-brand-400 opacity-85 transition group-hover:opacity-100"
                                />
                                <span className="text-[10px] text-slate-400 sm:text-xs">
                                    {weekday.format(date).slice(0, 2)}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}

function RecentUsers({ users }: { users: User[] }) {
    return (
        <Card>
            <CardHeader
                title="Newest members"
                description="The latest people to join"
                actions={
                    <Link href="/users" className={buttonClass({ variant: 'ghost', size: 'sm' })}>
                        View all
                        <ArrowRight />
                    </Link>
                }
            />
            <CardContent className="grid gap-1 px-3">
                {users.length === 0 && <p className="px-3 py-6 text-center text-sm text-slate-500">No users yet.</p>}
                {users.map((user) => (
                    <Link
                        key={user.id}
                        href={`/users/${user.id}`}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-slate-50"
                    >
                        <Avatar name={user.name} />
                        <span className="grid min-w-0 flex-1">
                            <span className="truncate text-sm font-medium text-slate-900">{user.name}</span>
                            <span className="truncate text-xs text-slate-500">{user.email}</span>
                        </span>
                        <span className="shrink-0 text-xs text-slate-400">{timeAgo(user.created_at)}</span>
                    </Link>
                ))}
            </CardContent>
        </Card>
    );
}

function OverviewSkeleton() {
    return (
        <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 4 }, (_, index) => (
                    <Card key={index} className="p-5">
                        <div className="flex items-start justify-between">
                            <div className="grid gap-3">
                                <Skeleton className="h-3.5 w-24" />
                                <Skeleton className="h-8 w-16" />
                            </div>
                            <Skeleton className="size-11 rounded-xl" />
                        </div>
                    </Card>
                ))}
            </div>

            <div className="grid gap-6 xl:grid-cols-3">
                <Card className="xl:col-span-2">
                    <div className="grid gap-2 px-6 pt-6">
                        <Skeleton className="h-4 w-28" />
                        <Skeleton className="h-3 w-48" />
                    </div>
                    <CardContent>
                        <div className="flex h-56 items-end gap-2.5">
                            {SKELETON_BARS.map((height, index) => (
                                <div key={index} className="flex-1" style={{ height: `${height}%` }}>
                                    <Skeleton className="h-full rounded-b-none" />
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <div className="grid gap-2 px-6 pt-6">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-40" />
                    </div>
                    <CardContent className="grid gap-4">
                        {Array.from({ length: 5 }, (_, index) => (
                            <div key={index} className="flex items-center gap-3">
                                <Skeleton className="size-9 rounded-full" />
                                <div className="grid flex-1 gap-2">
                                    <Skeleton className="h-3.5 w-32" />
                                    <Skeleton className="h-3 w-44" />
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

function MemberWelcome() {
    return (
        <Card>
            <CardContent className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <span className="flex size-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <BadgeCheck className="size-6" />
                </span>
                <div className="grid flex-1 gap-1">
                    <h2 className="font-semibold text-slate-900">You're all set</h2>
                    <p className="text-sm text-slate-500">
                        Your account is ready. Ask an administrator if you need access to more of the workspace.
                    </p>
                </div>
                <Link href="/profile" className={buttonClass({ variant: 'secondary' })}>
                    Manage profile
                </Link>
            </CardContent>
        </Card>
    );
}
