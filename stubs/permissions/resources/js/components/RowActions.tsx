import { router } from '@inertiajs/react';
import { Lock, MoreHorizontal, Pencil, Trash2, TriangleAlert } from 'lucide-react';
import { useState } from 'react';

import { buttonClass } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { DropdownButton, DropdownLink, DropdownSeparator, Dropdown } from '@/components/ui/Dropdown';

/** Edit and delete actions for a table row, or a lock for rows that can't change. */
export function RowActions({
    name,
    url,
    canUpdate,
    canDelete,
    locked,
    deleteDescription,
}: {
    name: string;
    url: string;
    canUpdate: boolean;
    canDelete: boolean;
    locked?: string;
    deleteDescription: string;
}) {
    const [confirming, setConfirming] = useState(false);
    const [deleting, setDeleting] = useState(false);

    if (locked) {
        return (
            <span title={locked} className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                <Lock className="size-3.5" />
                Locked
            </span>
        );
    }

    if (!canUpdate && !canDelete) {
        return null;
    }

    return (
        <div className="flex justify-end">
            <Dropdown
                label={`Actions for ${name}`}
                trigger={<MoreHorizontal className="size-4" />}
                triggerClassName={buttonClass({ variant: 'ghost', size: 'icon' })}
            >
                {canUpdate && (
                    <DropdownLink href={`${url}/edit`}>
                        <Pencil />
                        Edit
                    </DropdownLink>
                )}
                {canUpdate && canDelete && <DropdownSeparator />}
                {canDelete && (
                    <DropdownButton tone="danger" onClick={() => setConfirming(true)}>
                        <Trash2 />
                        Delete
                    </DropdownButton>
                )}
            </Dropdown>

            <ConfirmDialog
                open={confirming}
                onClose={() => setConfirming(false)}
                onConfirm={() =>
                    router.delete(url, {
                        preserveScroll: true,
                        onStart: () => setDeleting(true),
                        onFinish: () => {
                            setDeleting(false);
                            setConfirming(false);
                        },
                    })
                }
                processing={deleting}
                icon={<TriangleAlert />}
                title={`Delete ${name}?`}
                description={deleteDescription}
            />
        </div>
    );
}
