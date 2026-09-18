import { create } from 'zustand';
import { User } from '../../../types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, accessToken: string) => void;
  setAccessToken: (token: string) => void;
  setUser: (user: User) => void;
  logout: () => void;
  initialize: () => void;
}

/**
 * Auth store using Zustand.
 * Access token is stored in memory ONLY (not localStorage) to prevent XSS theft.
 * Refresh token is managed as an HttpOnly cookie by the backend.
 */
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  
  setAuth: (user, accessToken) => {
    set({ user, accessToken, isAuthenticated: true });
  },

  setAccessToken: (accessToken) => {
    set({ accessToken, isAuthenticated: true });
  },

  setUser: (user) => {
    set({ user });
  },
  
  logout: () => {
    set({ user: null, accessToken: null, isAuthenticated: false });
  },
  
  /**
   * Initialize from refresh token cookie.
   * Since the access token is in memory only, we need to call /auth/refresh
   * on page load to get a new access token from the HttpOnly cookie.
   * This is handled by the useAuth hook.
   */
  initialize: () => {
    // No-op: access token recovery is handled by useAuth hook
    // calling the /auth/refresh endpoint on mount.
  },
}));
