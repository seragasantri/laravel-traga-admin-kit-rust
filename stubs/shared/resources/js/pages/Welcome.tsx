import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, KeyRound, LayoutDashboard, Lock, Search, ShieldCheck, Table2, Users } from 'lucide-react';

import { AppLogo } from '@/components/AppLogo';
import { buttonClass } from '@/components/ui/Button';

const features = [
    { icon: Lock, title: 'Authentication', text: 'Log in, registration, password resets, and profile management.' },
    { icon: Users, title: 'User management', text: 'Create, edit, and remove users from one clean screen.' },
    { icon: ShieldCheck, title: 'Roles & permissions', text: 'Decide exactly who can see and change what.' },
    { icon: Table2, title: 'Fast tables', text: 'Server-side sorting, search, filters, and pagination.' },
];

export default function Welcome({ laravelVersion }: { laravelVersion: string }) {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Welcome" />

            <div className="relative min-h-screen overflow-hidden bg-white">
                <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-160 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-size-[48px_48px] mask-[radial-gradient(ellipse_at_top,black,transparent_65%)] opacity-60"
                />
                <div
                    aria-hidden="true"
                    className="absolute -top-40 left-1/2 size-160 -translate-x-1/2 rounded-full bg-brand-200/50 blur-3xl"
                />

                <header className="relative mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
                    <AppLogo />
                    <nav className="flex items-center gap-2">
                        {auth.user ? (
                            <Link href="/dashboard" className={buttonClass()}>
                                <LayoutDashboard />
                                Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link href="/login" className={buttonClass({ variant: 'ghost' })}>
                                    Log in
                                </Link>
                                <Link href="/register" className={buttonClass()}>
                                    Get started
                                </Link>
                            </>
                        )}
                    </nav>
                </header>

                <main className="relative mx-auto max-w-6xl px-6 pt-16 pb-24 sm:pt-24">
                    <div className="mx-auto grid max-w-3xl justify-items-center gap-6 text-center">
                        <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-200">
                            <span className="size-1.5 rounded-full bg-brand-600" />
                            Laravel for Rust v{laravelVersion}
                        </span>
                        <h1 className="text-4xl font-semibold tracking-tight text-balance text-slate-900 sm:text-6xl">
                            The admin panel your app{' '}
                            <span className="bg-linear-to-r from-brand-600 to-sky-500 bg-clip-text text-transparent">
                                deserves
                            </span>
                        </h1>
                        <p className="max-w-2xl text-lg text-pretty text-slate-500">
                            Authentication, users, roles, and permissions, ready on day one. Focus on what makes your
                            product different.
                        </p>
                        <div className="flex flex-wrap justify-center gap-3">
                            <Link
                                href={auth.user ? '/dashboard' : '/register'}
                                className={buttonClass({}, 'h-11 px-6')}
                            >
                                {auth.user ? 'Open dashboard' : 'Create your account'}
                                <ArrowRight />
                            </Link>
                            {!auth.user && (
                                <Link href="/login" className={buttonClass({ variant: 'secondary' }, 'h-11 px-6')}>
                                    Log in
                                </Link>
                            )}
                        </div>
                    </div>

                    <Preview />

                    <section className="mt-24 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {features.map((feature) => (
                            <div
                                key={feature.title}
                                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                            >
                                <span className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                                    <feature.icon className="size-5" />
                                </span>
                                <h2 className="mt-4 font-semibold text-slate-900">{feature.title}</h2>
                                <p className="mt-1.5 text-sm text-slate-500">{feature.text}</p>
                            </div>
                        ))}
                    </section>
                </main>

                <footer className="relative border-t border-slate-100 py-8 text-center text-sm text-slate-400">
                    Built with Laravel for Rust, Inertia, and React.
                </footer>
            </div>
        </>
    );
}

/** A picture of the dashboard, drawn with plain elements. */
function Preview() {
    return (
        <div aria-hidden="true" className="relative mx-auto mt-16 max-w-5xl">
            <div className="absolute -inset-4 rounded-[2rem] bg-linear-to-b from-brand-200/60 to-transparent blur-2xl" />
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-brand-900/10">
                <div className="flex items-center gap-1.5 border-b border-slate-100 bg-slate-50 px-4 py-3">
                    {['bg-red-300', 'bg-amber-300', 'bg-emerald-300'].map((color) => (
                        <span key={color} className={`size-2.5 rounded-full ${color}`} />
                    ))}
                </div>
                <div className="grid grid-cols-[180px_1fr] max-sm:grid-cols-1">
                    <div className="hidden space-y-2 border-r border-slate-100 p-4 sm:block">
                        {[LayoutDashboard, Users, ShieldCheck, KeyRound].map((Icon, index) => (
                            <div
                                key={index}
                                className={`flex items-center gap-2 rounded-lg px-2.5 py-2 ${index === 1 ? 'bg-brand-50 text-brand-600' : 'text-slate-300'}`}
                            >
                                <Icon className="size-4" />
                                <span
                                    className={`h-2 rounded-full ${index === 1 ? 'w-14 bg-brand-200' : 'w-16 bg-slate-100'}`}
                                />
                            </div>
                        ))}
                    </div>
                    <div className="grid gap-4 p-5">
                        <div className="grid grid-cols-3 gap-3">
                            {[72, 48, 64].map((width, index) => (
                                <div key={index} className="rounded-xl border border-slate-100 p-3 text-left">
                                    <span className="block h-2 w-12 rounded-full bg-slate-100" />
                                    <span
                                        className="mt-3 block h-4 rounded-full bg-slate-200"
                                        style={{ width: `${width}%` }}
                                    />
                                </div>
                            ))}
                        </div>
                        <div className="rounded-xl border border-slate-100">
                            <div className="flex items-center gap-2 border-b border-slate-100 p-3">
                                <Search className="size-3.5 text-slate-300" />
                                <span className="h-2 w-32 rounded-full bg-slate-100" />
                            </div>
                            {[0, 1, 2, 3].map((row) => (
                                <div
                                    key={row}
                                    className="flex items-center gap-3 border-b border-slate-50 px-3 py-2.5 last:border-0"
                                >
                                    <span className="size-6 rounded-full bg-linear-to-br from-brand-400 to-brand-600" />
                                    <span className="h-2 w-24 rounded-full bg-slate-200" />
                                    <span className="ml-auto h-4 w-12 rounded-full bg-brand-50 ring-1 ring-brand-100" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
