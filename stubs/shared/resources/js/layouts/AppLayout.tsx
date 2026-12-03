import { Head, Link, router, usePage } from '@inertiajs/react';
import { ChevronDown, KeyRound, LayoutDashboard, LogOut, Menu, ShieldCheck, UserRound, Users, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';

import { AppLogo } from '@/components/AppLogo';
import { Avatar } from '@/components/ui/Avatar';
import { DropdownButton, DropdownLink, DropdownSeparator, Dropdown } from '@/components/ui/Dropdown';
import { Spinner } from '@/components/ui/Spinner';
import { Toaster } from '@/components/ui/Toaster';
import { useCan } from '@/hooks/useCan';
import { usePageNavigation } from '@/hooks/usePageNavigation';
import { cn } from '@/lib/utils';

interface NavItem {
    href: string;
    label: string;
    icon: LucideIcon;
    permission?: string;
}

const navigation: { label?: string; items: NavItem[] }[] = [
    { items: [{ href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }] },
    {
        label: 'Management',
        items: [
            { href: '/users', label: 'Users', icon: Users, permission: 'users.view' },
            { href: '/roles', label: 'Roles', icon: ShieldCheck, permission: 'roles.view' },
            { href: '/permissions', label: 'Permissions', icon: KeyRound, permission: 'permissions.view' },
        ],
    },
    { label: 'Account', items: [{ href: '/profile', label: 'Profile', icon: UserRound }] },
];

export default function AppLayout({
    title,
    breadcrumbs = [],
    children,
}: {
    title: string;
    breadcrumbs?: { label: string; href?: string }[];
    children: ReactNode;
}) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const navigating = usePageNavigation();

    return (
        <>
            <Head title={title} />
            <Toaster />

            <div className="min-h-screen bg-slate-50">
                <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

                <div className="lg:pl-72">
                    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-slate-200/80 bg-white/80 px-4 backdrop-blur-md sm:px-8">
                        <button
                            type="button"
                            aria-label="Open navigation"
                            onClick={() => setSidebarOpen(true)}
                            className="-ml-1 rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
                        >
                            <Menu className="size-5" />
                        </button>

                        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
                            {[...breadcrumbs, { label: title }].map((crumb, index) => (
                                <span key={`${crumb.label}-${index}`} className="flex min-w-0 items-center gap-2">
                                    {index > 0 && <span className="text-slate-300">/</span>}
                                    {'href' in crumb && crumb.href ? (
                                        <Link
                                            href={crumb.href}
                                            className="truncate text-slate-500 hover:text-slate-900"
                                        >
                                            {crumb.label}
                                        </Link>
                                    ) : (
                                        <span className="truncate font-medium text-slate-900">{crumb.label}</span>
                                    )}
                                </span>
                            ))}
                        </nav>

                        <div className="ml-auto flex items-center gap-3">
                            {navigating && <Spinner className="size-5 text-brand-600" />}
                            <UserMenu />
                        </div>
                    </header>

                    <main className="relative mx-auto grid w-full max-w-7xl gap-6 px-4 py-8 sm:px-8">
                        {children}

                        {navigating && (
                            <div className="absolute inset-0 z-20 flex animate-fade-in items-start justify-center bg-slate-50/60 pt-40 backdrop-blur-[1px]">
                                <span className="flex items-center gap-3 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-lg ring-1 shadow-slate-900/10 ring-slate-200">
                                    <Spinner className="size-5 text-brand-600" />
                                    Loading page…
                                </span>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </>
    );
}

function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
    const { url } = usePage();
    const can = useCan();

    return (
        <>
            {open && (
                <div
                    aria-hidden="true"
                    onClick={onClose}
                    className="fixed inset-0 z-40 animate-fade-in bg-slate-900/40 backdrop-blur-[2px] lg:hidden"
                />
            )}

            <aside
                className={cn(
                    'fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200/80 bg-white transition-transform duration-200 lg:translate-x-0',
                    open ? 'translate-x-0' : '-translate-x-full',
                )}
            >
                <div className="flex h-16 items-center justify-between px-6">
                    <Link href="/dashboard">
                        <AppLogo />
                    </Link>
                    <button
                        type="button"
                        aria-label="Close navigation"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
                    >
                        <X className="size-5" />
                    </button>
                </div>

                <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-4">
                    {navigation.map((section, index) => {
                        const items = section.items.filter((item) => !item.permission || can(item.permission));

                        if (items.length === 0) {
                            return null;
                        }

                        return (
                            <div key={section.label ?? index} className="grid gap-1">
                                {section.label && (
                                    <p className="px-3 pb-1 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                                        {section.label}
                                    </p>
                                )}
                                {items.map((item) => {
                                    const active =
                                        url === item.href ||
                                        url.startsWith(`${item.href}/`) ||
                                        url.startsWith(`${item.href}?`);

                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={onClose}
                                            className={cn(
                                                'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                                                active
                                                    ? 'bg-brand-50 text-brand-700'
                                                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                                            )}
                                        >
                                            <item.icon
                                                className={cn(
                                                    'size-4.5',
                                                    active
                                                        ? 'text-brand-600'
                                                        : 'text-slate-400 group-hover:text-slate-600',
                                                )}
                                            />
                                            {item.label}
                                            {active && <span className="ml-auto size-1.5 rounded-full bg-brand-600" />}
                                        </Link>
                                    );
                                })}
                            </div>
                        );
                    })}
                </nav>
            </aside>
        </>
    );
}

function UserMenu() {
    const { auth } = usePage().props;

    if (!auth.user) {
        return null;
    }

    return (
        <Dropdown
            label="Account menu"
            triggerClassName="flex items-center gap-2.5 rounded-full py-1 pr-2 pl-1 transition hover:bg-slate-100"
            trigger={
                <>
                    <Avatar name={auth.user.name} size="sm" />
                    <span className="hidden text-left sm:grid">
                        <span className="text-sm leading-tight font-medium text-slate-900">{auth.user.name}</span>
                        <span className="text-xs leading-tight text-slate-500">{auth.roles[0] ?? 'Member'}</span>
                    </span>
                    <ChevronDown className="hidden size-4 text-slate-400 sm:block" />
                </>
            }
        >
            <div className="px-3 py-2">
                <p className="truncate text-sm font-medium text-slate-900">{auth.user.name}</p>
                <p className="truncate text-xs text-slate-500">{auth.user.email}</p>
            </div>
            <DropdownSeparator />
            <DropdownLink href="/profile">
                <UserRound />
                Profile
            </DropdownLink>
            <DropdownButton tone="danger" onClick={() => router.post('/logout')}>
                <LogOut />
                Log out
            </DropdownButton>
        </Dropdown>
    );
}
