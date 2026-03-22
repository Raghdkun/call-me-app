'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { useUser } from '@/hooks/useAuth';
import { useAuthStore } from '@/stores/authStore';
import type { User } from '@/types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  isAuthenticated: false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: user, isLoading } = useUser();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return (
    <AuthContext.Provider value={{ user: user ?? null, isLoading, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  return useContext(AuthContext);
}
