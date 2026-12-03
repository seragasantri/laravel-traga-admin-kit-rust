import type { User } from '@/types';

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: { user: User | null; roles: string[]; permissions: string[] };
            status: string | null;
        };
        flashDataType: {
            toast?: string;
        };
    }
}
