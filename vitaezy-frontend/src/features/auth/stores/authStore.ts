import { create } from 'zustand';
import { User } from '../../../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  setUser: (user: User) => void;
  logout: () => void;
  initialize: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  
  setAuth: (user, token) => {
    localStorage.setItem('vitaezy_token', token);
    set({ user, token, isAuthenticated: true });
  },

  setUser: (user) => {
    set({ user });
  },
  
  logout: () => {
    localStorage.removeItem('vitaezy_token');
    set({ user: null, token: null, isAuthenticated: false });
  },
  
  initialize: () => {
    const token = localStorage.getItem('vitaezy_token');
    if (token) {
      set({ token, isAuthenticated: true });
    }
  },
}));
