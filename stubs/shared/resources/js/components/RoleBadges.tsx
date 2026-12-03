import { ShieldCheck } from 'lucide-react';

import { Badge } from '@/components/ui/Badge';

export function RoleBadges({ roles }: { roles: string[] }) {
    if (roles.length === 0) {
        return <span className="text-slate-400">—</span>;
    }

    return (
        <span className="flex flex-wrap gap-1">
            {roles.map((role) => (
                <Badge key={role} tone={role === 'admin' ? 'brand' : 'slate'}>
                    {role === 'admin' && <ShieldCheck />}
                    {role}
                </Badge>
            ))}
        </span>
    );
}
