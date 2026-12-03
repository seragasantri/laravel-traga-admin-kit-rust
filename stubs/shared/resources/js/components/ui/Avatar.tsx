import { cn, initials } from '@/lib/utils';

const palettes = [
    'from-brand-500 to-brand-700',
    'from-sky-500 to-blue-700',
    'from-indigo-500 to-blue-700',
    'from-cyan-500 to-sky-700',
    'from-blue-400 to-indigo-600',
];

const sizes = {
    sm: 'size-8 text-xs ring-2',
    md: 'size-9 text-xs ring-2',
    lg: 'size-20 text-xl ring-4',
    xl: 'size-24 text-2xl ring-4',
};

export function Avatar({
    name,
    size = 'md',
    className,
}: {
    name: string;
    size?: keyof typeof sizes;
    className?: string;
}) {
    let hash = 0;

    for (let index = 0; index < name.length; index++) {
        hash += name.charCodeAt(index);
    }

    const palette = palettes[hash % palettes.length];

    return (
        <span
            aria-hidden="true"
            className={cn(
                'inline-flex shrink-0 items-center justify-center rounded-full bg-linear-to-br font-semibold text-white ring-white',
                sizes[size],
                palette,
                className,
            )}
        >
            {initials(name)}
        </span>
    );
}
