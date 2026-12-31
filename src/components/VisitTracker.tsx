'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export const VisitTracker = () => {
    const pathname = usePathname();

    useEffect(() => {
        if (!pathname || pathname.includes('ganesh-sahuP0108')) return;

        try {
            const sessionKey = `portfolio_visit_logged:${pathname}`;
            if (sessionStorage.getItem(sessionKey)) return;
            sessionStorage.setItem(sessionKey, '1');
        } catch {
            // Ignore sessionStorage errors in restricted browsers
        }

        fetch('/api/track-visit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ path: pathname }),
        }).catch(() => {});
    }, [pathname]);

    return null;
};
