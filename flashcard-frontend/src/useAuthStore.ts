import { create } from 'zustand';
import { apiRequest } from './api';

interface User {
    id: number;
    username: string;
}

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    checkAuth: () => Promise<void>;
    login: (username: string, password: string) => Promise<void>;
    register: (username: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isAuthenticated: false,
    isLoading: true,

    checkAuth: async () => {
        set({ isLoading: true });
        try {
            const user = await apiRequest('/auth/me');
            set({ user, isAuthenticated: true });
        } catch (error) {
            set({ user: null, isAuthenticated: false });
        } finally {
            set({ isLoading: false });
        }
    },

    login: async (username, password) => {
        await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password }),
        });
        // After login, fetch user details
        const user = await apiRequest('/auth/me');
        set({ user, isAuthenticated: true });
    },

    register: async (username, password) => {
        await apiRequest('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ username, password }),
        });
        // After register, auto login
        await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password }),
        });
        const user = await apiRequest('/auth/me');
        set({ user, isAuthenticated: true });
    },

    logout: async () => {
        try {
            await apiRequest('/auth/logout', { method: 'POST' });
        } catch (e) {
            console.error('Logout failed', e);
        }
        set({ user: null, isAuthenticated: false });
    },
}));
