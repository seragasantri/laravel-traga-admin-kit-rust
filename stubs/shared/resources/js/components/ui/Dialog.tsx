import type { ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export function Dialog({
    open,
    onClose,
    title,
    description,
    icon,
    children,
    className,
}: {
    open: boolean;
    onClose: () => void;
    title: ReactNode;
    description?: ReactNode;
    icon?: ReactNode;
    children?: ReactNode;
    className?: string;
}) {
    const panel = useRef<HTMLDivElement>(null);
    const close = useRef(onClose);
    close.current = onClose;

    useEffect(() => {
        if (!open) {
            return;
        }

        const onKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && close.current();
        document.addEventListener('keydown', onKeyDown);
        panel.current?.querySelector<HTMLElement>('input, button:not([data-dismiss])')?.focus();

        return () => document.removeEventListener('keydown', onKeyDown);
    }, [open]);

    if (!open) {
        return null;
    }

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
            <div
                className="absolute inset-0 animate-fade-in bg-slate-900/40 backdrop-blur-[2px]"
                onClick={onClose}
                aria-hidden="true"
            />
            <div
                ref={panel}
                role="dialog"
                aria-modal="true"
                className={cn(
                    'relative w-full max-w-md animate-slide-in rounded-2xl bg-white p-6 shadow-2xl shadow-slate-900/20',
                    className,
                )}
            >
                <div className="flex gap-4">
                    {icon && (
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600 [&_svg]:size-5">
                            {icon}
                        </span>
                    )}
                    <div className="grid flex-1 gap-1.5">
                        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
                        {description && <p className="text-sm text-slate-500">{description}</p>}
                    </div>
                </div>
                {children}
            </div>
        </div>,
        document.body,
    );
}

/** Ask before doing something that can't be undone. */
export function ConfirmDialog({
    open,
    onClose,
    onConfirm,
    title,
    description,
    icon,
    confirmLabel = 'Delete',
    processing = false,
}: {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: ReactNode;
    description?: ReactNode;
    icon?: ReactNode;
    confirmLabel?: string;
    processing?: boolean;
}) {
    return (
        <Dialog open={open} onClose={onClose} title={title} description={description} icon={icon}>
            <div className="mt-6 flex justify-end gap-3">
                <Button variant="secondary" onClick={onClose} disabled={processing} data-dismiss>
                    Cancel
                </Button>
                <Button variant="danger" onClick={onConfirm} loading={processing}>
                    {confirmLabel}
                </Button>
            </div>
        </Dialog>
    );
}
