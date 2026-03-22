'use client';

import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { authApi } from '@/lib/api';
import type { LoginRequest } from '@/types';

export function useUser() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const setUser = useAuthStore((s) => s.setUser);

  const query = useQuery({
    queryKey: ['admin-user'],
    queryFn: () => authApi.me(),
    enabled: isAuthenticated,
    select: (res) => res.data,
    staleTime: 5 * 60 * 1000,
  });

  // Sync user data to Zustand store outside of render via useEffect
  useEffect(() => {
    if (query.data) {
      setUser(query.data);
    }
  }, [query.data, setUser]);

  return query;
}

export function useLogin() {
  const store = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: LoginRequest) => authApi.login(data),
    onSuccess: (res) => {
      store.setTokens(res.data.access_token, res.data.refresh_token);
      queryClient.invalidateQueries({ queryKey: ['admin-user'] });
      router.push('/');
    },
  });
}

export function useLogout() {
  const store = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: () => {
      store.logout();
      queryClient.clear();
      router.push('/login');
    },
  });
}
