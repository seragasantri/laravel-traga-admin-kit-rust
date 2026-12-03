import { Link } from '@inertiajs/react';
import type { ComponentProps, ReactNode } from 'react';
import { createContext, useContext, useRef, useState } from 'react';

import { useOutsideClick } from '@/components/ui/Combobox';
import { cn } from '@/lib/utils';

const CloseDropdown = createContext<() => void>(() => {});

export function Dropdown({
    trigger,
    label,
    align = 'end',
    triggerClassName,
    children,
}: {
    trigger: ReactNode;
    label: string;
    align?: 'start' | 'end';
    triggerClassName?: string;
    children: ReactNode;
}) {
    const root = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);

    useOutsideClick(root, open, close);

    return (
        <div ref={root} className="relative">
            <button
                type="button"
                aria-label={label}
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                onKeyDown={(event) => event.key === 'Escape' && close()}
                className={triggerClassName}
            >
                {trigger}
            </button>

            {open && (
                <div
                    role="menu"
                    className={cn(
                        'absolute top-full z-40 mt-2 min-w-52 animate-slide-in rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10',
                        align === 'end' ? 'right-0' : 'left-0',
                    )}
                >
                    <CloseDropdown.Provider value={close}>{children}</CloseDropdown.Provider>
                </div>
            )}
        </div>
    );
}

const item =
    'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 [&_svg]:size-4 [&_svg]:text-slate-400';

export function DropdownLink({ className, ...props }: ComponentProps<typeof Link>) {
    const close = useContext(CloseDropdown);

    return <Link role="menuitem" className={cn(item, className)} onClick={close} {...props} />;
}

export function DropdownButton({
    className,
    tone = 'default',
    onClick,
    ...props
}: ComponentProps<'button'> & { tone?: 'default' | 'danger' }) {
    const close = useContext(CloseDropdown);

    return (
        <button
            type="button"
            role="menuitem"
            className={cn(
                item,
                tone === 'danger' && 'text-red-600 hover:bg-red-50 hover:text-red-700 [&_svg]:text-red-500',
                className,
            )}
            onClick={(event) => {
                close();
                onClick?.(event);
            }}
            {...props}
        />
    );
}

export function DropdownSeparator() {
    return <div role="separator" className="my-1.5 h-px bg-slate-100" />;
}
