import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import Cookies from 'js-cookie';
import type { POSUser } from '@/types';

interface AuthState {
  user: POSUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
}

interface AuthActions {
  login: (user: POSUser, token: string) => void;
  logout: () => void;
  setUser: (user: POSUser) => void;
}

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,

      login: (user, token) => {
        Cookies.set('pos_access_token', token, { path: '/' });
        set({ user, accessToken: token, isAuthenticated: true });
      },

      logout: () => {
        Cookies.remove('pos_access_token', { path: '/' });
        set({ user: null, accessToken: null, isAuthenticated: false });
      },

      setUser: (user) => set({ user }),
    }),
    {
      name: 'pos-auth',
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);
