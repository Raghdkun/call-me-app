import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import Cookies from 'js-cookie';
import type { User } from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      setUser: (user) => set({ user, isAuthenticated: !!user }),

      setTokens: (accessToken, refreshToken) => {
        Cookies.set('admin_access_token', accessToken, { expires: 7 });
        Cookies.set('admin_refresh_token', refreshToken, { expires: 30 });
        set({ isAuthenticated: true });
      },

      logout: () => {
        Cookies.remove('admin_access_token');
        Cookies.remove('admin_refresh_token');
        set({ user: null, isAuthenticated: false });
      },
    }),
    { name: 'admin-auth-store', partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }) }
  )
);
