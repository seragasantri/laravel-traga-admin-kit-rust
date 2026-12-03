import { usePage } from '@inertiajs/react';
import { CircleCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';

/** Shows the `toast` flashed by the server, such as "User created." */
export function Toaster() {
    const { flash } = usePage();
    const [dismissed, setDismissed] = useState<object | null>(null);
    const message = typeof flash.toast === 'string' && dismissed !== flash ? flash.toast : null;

    useEffect(() => {
        if (message === null) {
            return;
        }

        const timer = setTimeout(() => setDismissed(flash), 4000);

        return () => clearTimeout(timer);
    }, [flash, message]);

    if (message === null) {
        return null;
    }

    return (
        <div
            aria-live="polite"
            className="pointer-events-none fixed inset-x-4 top-4 z-50 flex justify-end sm:inset-x-6"
        >
            <div
                role="status"
                className="pointer-events-auto flex w-full max-w-sm animate-slide-in items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/10"
            >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <CircleCheck className="size-4.5" />
                </span>
                <p className="flex-1 pt-1.5 text-sm font-medium text-slate-800">{message}</p>
                <button
                    type="button"
                    aria-label="Dismiss"
                    onClick={() => setDismissed(flash)}
                    className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                >
                    <X className="size-4" />
                </button>
            </div>
        </div>
    );
}
