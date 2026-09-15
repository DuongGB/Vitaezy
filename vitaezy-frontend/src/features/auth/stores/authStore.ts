import { create } from 'zustand';

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  loadFromStorage: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  
  setAuth: (user, token) => {
    localStorage.setItem('vitaezy_token', token);
    set({ user, token, isAuthenticated: true });
  },
  
  logout: () => {
    localStorage.removeItem('vitaezy_token');
    set({ user: null, token: null, isAuthenticated: false });
  },
  
  loadFromStorage: () => {
    const token = localStorage.getItem('vitaezy_token');
    if (token) {
      set({ token, isAuthenticated: true });
    }
  },
}));
