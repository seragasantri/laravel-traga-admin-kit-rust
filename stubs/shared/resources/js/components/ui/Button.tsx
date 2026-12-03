import { Link } from '@inertiajs/react';
import type { ComponentProps } from 'react';

import { Spinner } from '@/components/ui/Spinner';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-outline';
type Size = 'sm' | 'md' | 'icon';

const base =
    'inline-flex shrink-0 items-center justify-center gap-2 rounded-lg text-sm font-medium whitespace-nowrap transition focus-visible:ring-4 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-60 [&_svg]:size-4';

const variants: Record<Variant, string> = {
    primary: 'bg-brand-600 text-white shadow-sm shadow-brand-600/20 hover:bg-brand-700 focus-visible:ring-brand-200',
    secondary:
        'border border-slate-200 bg-white text-slate-700 shadow-xs hover:border-slate-300 hover:bg-slate-50 focus-visible:ring-slate-100',
    ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-slate-100',
    danger: 'bg-red-600 text-white shadow-sm shadow-red-600/20 hover:bg-red-700 focus-visible:ring-red-100',
    'danger-outline':
        'border border-red-200 bg-white text-red-600 hover:border-red-300 hover:bg-red-50 focus-visible:ring-red-100',
};

const sizes: Record<Size, string> = {
    sm: 'h-8 px-3',
    md: 'h-10 px-4',
    icon: 'size-9',
};

export interface ButtonStyle {
    variant?: Variant;
    size?: Size;
}

export function buttonClass({ variant = 'primary', size = 'md' }: ButtonStyle = {}, className?: string): string {
    return cn(base, variants[variant], sizes[size], className);
}

export function Button({
    variant,
    size,
    loading = false,
    className,
    disabled,
    children,
    type = 'button',
    ...props
}: ComponentProps<'button'> & ButtonStyle & { loading?: boolean }) {
    return (
        <button
            type={type}
            disabled={disabled || loading}
            className={buttonClass({ variant, size }, className)}
            {...props}
        >
            {loading && <Spinner />}
            {children}
        </button>
    );
}

export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & ButtonStyle) {
    return <Link className={buttonClass({ variant, size }, className)} {...props} />;
}
