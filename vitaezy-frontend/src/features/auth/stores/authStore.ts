import { create } from 'zustand';
import { User } from '../../../types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
  isInitializing: boolean;
  setAuth: (user: User, accessToken: string) => void;
  setAccessToken: (token: string) => void;
  setUser: (user: User) => void;
  setInitialized: (initialized: boolean) => void;
  setInitializing: (initializing: boolean) => void;
  logout: () => void;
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
  isInitialized: false,
  isInitializing: false,
  
  setAuth: (user, accessToken) => {
    set({ user, accessToken, isAuthenticated: true, isInitialized: true, isInitializing: false });
  },

  setAccessToken: (accessToken) => {
    set({ accessToken, isAuthenticated: true, isInitialized: true, isInitializing: false });
  },

  setUser: (user) => {
    set({ user });
  },

  setInitialized: (isInitialized) => {
    set({ isInitialized });
  },

  setInitializing: (isInitializing) => {
    set({ isInitializing });
  },
  
  logout: () => {
    set({ user: null, accessToken: null, isAuthenticated: false, isInitialized: true, isInitializing: false });
  },
}));
