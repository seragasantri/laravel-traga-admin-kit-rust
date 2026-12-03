import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Ban, FileQuestion, ServerCrash, ShieldAlert } from 'lucide-react';

import { buttonClass } from '@/components/ui/Button';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

const titles: Record<number, string> = {
    403: 'Access denied',
    404: 'Page not found',
    419: 'Page expired',
    429: 'Too many requests',
    500: 'Something went wrong',
    503: 'Down for maintenance',
};

export default function Error({ error }: Props) {
    const Icon =
        error.status === 403
            ? ShieldAlert
            : error.status === 404
              ? FileQuestion
              : error.status >= 500
                ? ServerCrash
                : Ban;

    return (
        <>
            <Head title={titles[error.status] ?? `Error ${error.status}`} />

            <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-6">
                <div
                    aria-hidden="true"
                    className="absolute -top-40 left-1/2 size-140 -translate-x-1/2 rounded-full bg-brand-100/70 blur-3xl"
                />

                <main className="relative grid max-w-md justify-items-center gap-5 text-center">
                    <span className="flex size-16 items-center justify-center rounded-2xl bg-white text-brand-600 shadow-lg ring-1 shadow-brand-900/5 ring-slate-200">
                        <Icon className="size-7" />
                    </span>
                    <p className="text-sm font-semibold tracking-widest text-brand-600">ERROR {error.status}</p>
                    <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
                        {titles[error.status] ?? 'Something went wrong'}
                    </h1>
                    <p className="text-slate-500">{error.message}</p>
                    <div className="mt-2 flex gap-3">
                        <button
                            type="button"
                            onClick={() => window.history.back()}
                            className={buttonClass({ variant: 'secondary' })}
                        >
                            <ArrowLeft />
                            Go back
                        </button>
                        <Link href="/" className={buttonClass()}>
                            Home
                        </Link>
                    </div>
                </main>
            </div>
        </>
    );
}
