'use client';
import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/authStore';
import { authApi } from '@/lib/api';
import type { LoginCredentials, PinLoginCredentials } from '@/types';

export function useAuth() {
  const { user, isAuthenticated, login: setAuth, logout: clearAuth } = useAuthStore();

  const loginMutation = useMutation({
    mutationFn: (credentials: LoginCredentials) => authApi.login(credentials),
    onSuccess: (response) => {
      const { user, access_token } = response.data;
      setAuth(user, access_token);
    },
  });

  const pinLoginMutation = useMutation({
    mutationFn: (credentials: PinLoginCredentials) => authApi.pinLogin(credentials),
    onSuccess: (response) => {
      const { user, access_token } = response.data;
      setAuth(user, access_token);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: () => clearAuth(),
  });

  return {
    user,
    isAuthenticated,
    login: loginMutation.mutateAsync,
    pinLogin: pinLoginMutation.mutateAsync,
    logout: logoutMutation.mutate,
    isLoggingIn: loginMutation.isPending || pinLoginMutation.isPending,
  };
}
