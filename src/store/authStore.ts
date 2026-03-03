import { create } from 'zustand';
import type { AuthResponse } from '../types';

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

function loadFromStorage(): { token: string | null; user: AuthResponse | null } {
  const token = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
  const userRaw = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
  if (token && userRaw) {
    try {
      return { token, user: JSON.parse(userRaw) as AuthResponse };
    } catch {
      return { token: null, user: null };
    }
  }
  return { token: null, user: null };
}

interface AuthStore {
  token: string | null;
  user: AuthResponse | null;
  setAuth: (user: AuthResponse, remember: boolean) => void;
  logout: () => void;
  init: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  ...loadFromStorage(),

  init: () => {
    set(loadFromStorage());
  },

  setAuth: (user: AuthResponse, remember: boolean) => {
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(TOKEN_KEY, user.token);
    storage.setItem(USER_KEY, JSON.stringify(user));
    set({ token: user.token, user });
  },

  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    set({ token: null, user: null });
  },
}));
