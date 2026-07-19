import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthUser } from '@/types';
import { authApi, type SignupPayload } from '@/api';

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (data: SignupPayload) => Promise<boolean>;
  resetPin: (email: string, newPin: string) => Promise<string | null>;
  loginWithPin: (pin: string) => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
  validateSession: () => Promise<boolean>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const { user, token } = await authApi.login(
            email.trim().toLowerCase(),
            password.trim()
          );
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
          return true;
        } catch (err) {
          set({
            isLoading: false,
            error: err instanceof Error ? err.message : 'Login failed',
          });
          return false;
        }
      },

      signup: async (data: SignupPayload) => {
        set({ isLoading: true, error: null });
        try {
          const { user, token } = await authApi.signup({
            ...data,
            name: data.name.trim(),
            email: data.email.trim().toLowerCase(),
            pin: data.pin.trim(),
          });
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
          return true;
        } catch (err) {
          set({
            isLoading: false,
            error: err instanceof Error ? err.message : 'Sign up failed',
          });
          return false;
        }
      },

      resetPin: async (email: string, newPin: string) => {
        set({ isLoading: true, error: null });
        try {
          const { message } = await authApi.resetPin(
            email.trim().toLowerCase(),
            newPin.trim()
          );
          set({ isLoading: false, error: null });
          return message;
        } catch (err) {
          set({
            isLoading: false,
            error: err instanceof Error ? err.message : 'PIN reset failed',
          });
          return null;
        }
      },

      loginWithPin: async (pin: string) => {
        set({ isLoading: true, error: null });
        try {
          const { user, token } = await authApi.loginWithPin(pin);
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
          return true;
        } catch (err) {
          set({
            isLoading: false,
            error: err instanceof Error ? err.message : 'Invalid PIN',
          });
          return false;
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        });
      },

      clearError: () => set({ error: null }),

      validateSession: async () => {
        const { token, isAuthenticated } = get();
        if (!token || !isAuthenticated) return false;
        try {
          const { user } = await authApi.me();
          set({ user, isAuthenticated: true });
          return true;
        } catch {
          set({ user: null, token: null, isAuthenticated: false });
          return false;
        }
      },
    }),
    {
      name: 'savory-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
