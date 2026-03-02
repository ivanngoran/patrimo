'use client';

/**
 * Auth hook — manages authentication state client-side
 * Uses TanStack Query for server state, localStorage for tokens
 */
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, setTokens, clearTokens, loadTokens, getAccessToken } from '@/lib/api-client';

interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    tenantId: string;
}

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}

interface LoginPayload {
    email: string;
    password: string;
}

interface RegisterPayload {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    companyName: string;
    companySlug: string;
}

interface AuthResponse {
    accessToken: string;
    refreshToken: string;
    user: User;
}

export function useAuth() {
    const router = useRouter();
    const [state, setState] = useState<AuthState>({
        user: null,
        isAuthenticated: false,
        isLoading: true,
    });

    // Initialize from localStorage
    useEffect(() => {
        const { accessToken } = loadTokens();
        if (accessToken) {
            // Attempt to decode JWT to get user info
            try {
                const payload = JSON.parse(atob(accessToken.split('.')[1]));
                setState({
                    user: {
                        id: payload.sub,
                        email: payload.email ?? '',
                        firstName: payload.firstName ?? '',
                        lastName: payload.lastName ?? '',
                        role: payload.role ?? '',
                        tenantId: payload.tenantId ?? '',
                    },
                    isAuthenticated: true,
                    isLoading: false,
                });
            } catch {
                clearTokens();
                setState({ user: null, isAuthenticated: false, isLoading: false });
            }
        } else {
            setState({ user: null, isAuthenticated: false, isLoading: false });
        }
    }, []);

    const login = useCallback(
        async (payload: LoginPayload) => {
            const data = await api.post<AuthResponse>('/auth/login', payload);
            setTokens(data.accessToken, data.refreshToken);
            setState({
                user: data.user,
                isAuthenticated: true,
                isLoading: false,
            });
            router.push('/');
        },
        [router],
    );

    const register = useCallback(
        async (payload: RegisterPayload) => {
            const data = await api.post<AuthResponse>('/auth/register', payload);
            setTokens(data.accessToken, data.refreshToken);
            setState({
                user: data.user,
                isAuthenticated: true,
                isLoading: false,
            });
            router.push('/');
        },
        [router],
    );

    const logout = useCallback(async () => {
        try {
            const token = getAccessToken();
            if (token) {
                await api.post('/auth/logout');
            }
        } catch {
            // ignore — we're logging out anyway
        } finally {
            clearTokens();
            setState({ user: null, isAuthenticated: false, isLoading: false });
            router.push('/login');
        }
    }, [router]);

    return {
        ...state,
        login,
        register,
        logout,
    };
}
