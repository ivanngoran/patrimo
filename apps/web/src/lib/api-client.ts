/**
 * API Client avec gestion automatique du JWT refresh
 * CA-1.5.4, CA-1.5.7
 *
 * ⚠️ JAMAIS de fetch() direct dans les composants — toujours via TanStack Query + api-client
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1';

type TokenStore = {
    accessToken: string | null;
    refreshToken: string | null;
};

let tokens: TokenStore = {
    accessToken: null,
    refreshToken: null,
};

let refreshPromise: Promise<string | null> | null = null;

// ── Token management ──────────────────────────────────────────────────────────

export function setTokens(accessToken: string, refreshToken: string) {
    tokens = { accessToken, refreshToken };
    if (typeof window !== 'undefined') {
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
    }
}

export function clearTokens() {
    tokens = { accessToken: null, refreshToken: null };
    if (typeof window !== 'undefined') {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
    }
}

export function loadTokens(): TokenStore {
    if (typeof window !== 'undefined') {
        tokens = {
            accessToken: localStorage.getItem('accessToken'),
            refreshToken: localStorage.getItem('refreshToken'),
        };
    }
    return tokens;
}

export function getAccessToken(): string | null {
    return tokens.accessToken;
}

// ── Refresh logic ─────────────────────────────────────────────────────────────

async function refreshAccessToken(): Promise<string | null> {
    if (!tokens.refreshToken) return null;

    try {
        const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken: tokens.refreshToken }),
        });

        if (!res.ok) {
            clearTokens();
            return null;
        }

        const data = await res.json();
        tokens.accessToken = data.accessToken;
        if (typeof window !== 'undefined') {
            localStorage.setItem('accessToken', data.accessToken);
        }
        return data.accessToken;
    } catch {
        clearTokens();
        return null;
    }
}

// ── Core fetch wrapper ────────────────────────────────────────────────────────

export interface ApiError {
    message: string;
    statusCode: number;
    error?: string;
}

export class ApiRequestError extends Error {
    constructor(
        public readonly statusCode: number,
        public readonly body: ApiError,
    ) {
        super(body.message ?? `API Error ${statusCode}`);
        this.name = 'ApiRequestError';
    }
}

async function rawFetch(path: string, init?: RequestInit): Promise<Response> {
    const url = path.startsWith('http') ? path : `${API_BASE_URL}${path}`;
    const headers = new Headers(init?.headers);

    if (tokens.accessToken) {
        headers.set('Authorization', `Bearer ${tokens.accessToken}`);
    }

    if (!headers.has('Content-Type') && init?.body) {
        headers.set('Content-Type', 'application/json');
    }

    return fetch(url, { ...init, headers });
}

/**
 * Fetch wrapper with automatic 401 → refresh → retry
 */
export async function apiClient<T = unknown>(
    path: string,
    init?: RequestInit,
): Promise<T> {
    let res = await rawFetch(path, init);

    // 401 → try refresh token once
    if (res.status === 401 && tokens.refreshToken) {
        // Deduplicate concurrent refresh calls
        if (!refreshPromise) {
            refreshPromise = refreshAccessToken().finally(() => {
                refreshPromise = null;
            });
        }

        const newToken = await refreshPromise;
        if (newToken) {
            res = await rawFetch(path, init);
        } else {
            // Refresh failed → redirect to login
            if (typeof window !== 'undefined') {
                window.location.href = '/login';
            }
            throw new ApiRequestError(401, {
                message: 'Session expirée',
                statusCode: 401,
            });
        }
    }

    // 204 No Content
    if (res.status === 204) {
        return undefined as T;
    }

    const body = await res.json();

    if (!res.ok) {
        throw new ApiRequestError(res.status, body);
    }

    return body as T;
}

// ── Convenience methods ───────────────────────────────────────────────────────

export const api = {
    get: <T = unknown>(path: string) => apiClient<T>(path),

    post: <T = unknown>(path: string, data?: unknown) =>
        apiClient<T>(path, {
            method: 'POST',
            body: data ? JSON.stringify(data) : undefined,
        }),

    patch: <T = unknown>(path: string, data?: unknown) =>
        apiClient<T>(path, {
            method: 'PATCH',
            body: data ? JSON.stringify(data) : undefined,
        }),

    delete: <T = void>(path: string) =>
        apiClient<T>(path, { method: 'DELETE' }),
};
