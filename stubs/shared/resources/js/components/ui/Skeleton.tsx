import { cn } from '@/lib/utils';

/** A shimmering placeholder shown while data loads. */
export function Skeleton({ className }: { className?: string }) {
    return (
        <div
            aria-hidden="true"
            className={cn(
                'animate-shimmer rounded-md bg-linear-to-r from-slate-100 via-slate-200/80 to-slate-100 bg-size-[200%_100%]',
                className,
            )}
        />
    );
}

/** Lines of text that are still loading. */
export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
    return (
        <div className={cn('grid gap-2.5', className)}>
            {Array.from({ length: lines }, (_, line) => (
                <Skeleton key={line} className={cn('h-3.5', line === lines - 1 ? 'w-2/3' : 'w-full')} />
            ))}
        </div>
    );
}
