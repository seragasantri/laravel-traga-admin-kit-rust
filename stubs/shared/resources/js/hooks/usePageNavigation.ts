import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

/**
 * Whether Inertia is loading another page. Partial reloads, such as a table changing pages, and
 * form submissions show their own loading state instead.
 */
export function usePageNavigation(delay = 120): boolean {
    const [navigating, setNavigating] = useState(false);

    useEffect(() => {
        let timer: ReturnType<typeof setTimeout> | undefined;

        const stopStart = router.on('start', (event) => {
            const visit = event.detail.visit;
            const partial = visit.only.length > 0 || visit.except.length > 0;

            if (partial || visit.prefetch || visit.method !== 'get') {
                return;
            }

            timer = setTimeout(() => setNavigating(true), delay);
        });

        const stopFinish = router.on('finish', () => {
            clearTimeout(timer);
            setNavigating(false);
        });

        return () => {
            clearTimeout(timer);
            stopStart();
            stopFinish();
        };
    }, [delay]);

    return navigating;
}
