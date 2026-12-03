import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils';

export const control =
    'block h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-xs transition placeholder:text-slate-400 hover:border-slate-300 focus:border-brand-500 focus:ring-4 focus:ring-brand-100 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 aria-invalid:border-red-400 aria-invalid:focus:ring-red-100';

export function Input({ className, icon, ...props }: ComponentProps<'input'> & { icon?: ReactNode }) {
    if (!icon) {
        return <input className={cn(control, className)} {...props} />;
    }

    return (
        <div className={cn('relative', className)}>
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400 [&_svg]:size-4">
                {icon}
            </span>
            <input className={cn(control, 'pl-9')} {...props} />
        </div>
    );
}

export function Checkbox({
    label,
    description,
    className,
    ...props
}: Omit<ComponentProps<'input'>, 'type'> & { label: ReactNode; description?: ReactNode }) {
    return (
        <label className={cn('flex cursor-pointer items-start gap-3 text-sm', className)}>
            <input
                type="checkbox"
                className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-slate-300 accent-brand-600 disabled:cursor-not-allowed"
                {...props}
            />
            <span className="grid gap-0.5">
                <span className="font-medium text-slate-700">{label}</span>
                {description && <span className="text-slate-500">{description}</span>}
            </span>
        </label>
    );
}

export function Field({
    label,
    htmlFor,
    error,
    hint,
    children,
    className,
}: {
    label: ReactNode;
    htmlFor?: string;
    error?: string;
    hint?: ReactNode;
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={cn('grid gap-1.5', className)}>
            <label htmlFor={htmlFor} className="text-sm font-medium text-slate-700">
                {label}
            </label>
            {children}
            {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
            {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
    );
}
