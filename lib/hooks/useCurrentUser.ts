'use client';

import { useEffect, useState } from 'react';

export interface CurrentUser {
    id: string;
    login: string;
    name: string | null;
    avatar_url: string | null;
    /** true solo para el dueño del sitio (gating de /admin). */
    isOwner?: boolean;
}

interface MeResponse {
    user: CurrentUser | null;
}

let inFlight: Promise<CurrentUser | null> | null = null;

function fetchCurrentUser(): Promise<CurrentUser | null> {
    if (!inFlight) {
        inFlight = fetch('/api/auth/me', { credentials: 'same-origin', signal: AbortSignal.timeout(10_000) })
            .then((res) => (res.ok ? res.json() : { user: null }))
            .then((data: MeResponse) => data.user)
            .catch(() => null)
            .finally(() => {
                inFlight = null;
            });
    }
    return inFlight;
}

export function useCurrentUser() {
    const [user, setUser] = useState<CurrentUser | null | undefined>(undefined);

    useEffect(() => {
        let cancelled = false;
        fetchCurrentUser().then((nextUser) => {
            if (!cancelled) setUser(nextUser);
        });
        return () => {
            cancelled = true;
        };
    }, []);

    return {
        user,
        isLoading: user === undefined,
    };
}
