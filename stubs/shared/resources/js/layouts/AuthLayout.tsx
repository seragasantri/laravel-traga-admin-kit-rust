import { Head, Link } from '@inertiajs/react';
import { CircleCheck } from 'lucide-react';
import type { ReactNode } from 'react';

import { AppLogo } from '@/components/AppLogo';

const highlights = [
    'Users, roles, and permissions in one place',
    'Fast tables with sorting, search, and filters',
    'Built on Laravel for Rust and Inertia',
];

export default function AuthLayout({
    title,
    description,
    status,
    children,
}: {
    title: string;
    description: string;
    status?: string | null;
    children: ReactNode;
}) {
    return (
        <>
            <Head title={title} />

            <div className="grid min-h-screen bg-white lg:grid-cols-2">
                <div className="flex flex-col px-6 py-8 sm:px-12">
                    <Link href="/" className="w-fit">
                        <AppLogo />
                    </Link>

                    <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
                        <div className="mb-8 grid gap-2">
                            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
                            <p className="text-sm text-slate-500">{description}</p>
                        </div>

                        {status && (
                            <div
                                role="status"
                                className="mb-6 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
                            >
                                <CircleCheck className="mt-0.5 size-4 shrink-0" />
                                {status}
                            </div>
                        )}

                        {children}
                    </div>
                </div>

                <aside className="relative hidden overflow-hidden bg-linear-to-br from-brand-600 via-brand-700 to-brand-900 lg:flex lg:flex-col lg:justify-between lg:p-12">
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.07)_1px,transparent_1px)] bg-size-[44px_44px] mask-[radial-gradient(ellipse_at_top_right,black,transparent_70%)]"
                    />
                    <div
                        aria-hidden="true"
                        className="absolute -top-24 -right-24 size-96 rounded-full bg-brand-400/30 blur-3xl"
                    />
                    <div
                        aria-hidden="true"
                        className="absolute -bottom-32 -left-20 size-96 rounded-full bg-sky-400/20 blur-3xl"
                    />

                    <div className="relative">
                        <AppLogo inverted />
                    </div>

                    <div className="relative grid max-w-md gap-8">
                        <h2 className="text-4xl leading-tight font-semibold tracking-tight text-white">
                            Manage your team with confidence.
                        </h2>
                        <ul className="grid gap-4">
                            {highlights.map((highlight) => (
                                <li key={highlight} className="flex items-center gap-3 text-brand-50">
                                    <span className="flex size-6 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25">
                                        <CircleCheck className="size-3.5" />
                                    </span>
                                    {highlight}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="relative rounded-2xl bg-white/10 p-5 ring-1 ring-white/20 backdrop-blur-sm">
                        <div className="flex items-center gap-3">
                            {['bg-sky-300', 'bg-brand-300', 'bg-indigo-300'].map((color) => (
                                <span
                                    key={color}
                                    className={`size-8 rounded-full ring-2 ring-brand-700 ${color} -mr-5 last:mr-0`}
                                />
                            ))}
                            <p className="ml-6 text-sm text-brand-50">Your whole team, one secure dashboard.</p>
                        </div>
                    </div>
                </aside>
            </div>
        </>
    );
}
