import type { ReactNode } from 'react';

import { Skeleton, SkeletonText } from '@/components/ui/Skeleton';
import { cn } from '@/lib/utils';

export function Card({ className, children }: { className?: string; children: ReactNode }) {
    return (
        <section
            className={cn(
                'rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.08)]',
                className,
            )}
        >
            {children}
        </section>
    );
}

export function CardHeader({
    title,
    description,
    actions,
    className,
}: {
    title: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
    className?: string;
}) {
    return (
        <header className={cn('flex flex-wrap items-start justify-between gap-4 px-6 pt-6', className)}>
            <div className="grid gap-1">
                <h2 className="text-base font-semibold text-slate-900">{title}</h2>
                {description && <p className="text-sm text-slate-500">{description}</p>}
            </div>
            {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
    );
}

export function CardContent({ className, children }: { className?: string; children: ReactNode }) {
    return <div className={cn('px-6 py-6', className)}>{children}</div>;
}

export function CardFooter({ className, children }: { className?: string; children: ReactNode }) {
    return (
        <footer
            className={cn(
                'flex flex-wrap items-center justify-end gap-3 rounded-b-2xl border-t border-slate-100 bg-slate-50/60 px-6 py-4',
                className,
            )}
        >
            {children}
        </footer>
    );
}

/** A card whose content is still loading. */
export function CardSkeleton({ lines = 4, className }: { lines?: number; className?: string }) {
    return (
        <Card className={className}>
            <div className="grid gap-2 px-6 pt-6">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-64 max-w-full" />
            </div>
            <CardContent>
                <SkeletonText lines={lines} />
            </CardContent>
        </Card>
    );
}
