import { usePage } from '@inertiajs/react';
import { Layers } from 'lucide-react';

import { cn } from '@/lib/utils';

export function AppLogoIcon({ className }: { className?: string }) {
    return (
        <span
            className={cn(
                'flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-brand-500 to-brand-700 text-white shadow-md shadow-brand-600/30',
                className,
            )}
        >
            <Layers className="size-5" />
        </span>
    );
}

export function AppLogo({ inverted = false }: { inverted?: boolean }) {
    const { name } = usePage().props;

    return (
        <span className="flex items-center gap-2.5">
            <AppLogoIcon className={cn(inverted && 'from-white/25 to-white/10 shadow-none ring-1 ring-white/30')} />
            <span className={cn('text-base font-semibold tracking-tight', inverted ? 'text-white' : 'text-slate-900')}>
                {name}
            </span>
        </span>
    );
}
