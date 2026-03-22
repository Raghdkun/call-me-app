"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/authStore";
import { authApi } from "@/lib/api/auth";
import type {
  LoginRequest,
  RegisterRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
} from "@/types/user";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

export function useUser() {
  const { isAuthenticated } = useAuthStore();
  return useQuery({
    queryKey: ["user", "me"],
    queryFn: authApi.me,
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
  });
}

export function useLogin() {
  const { setTokens } = useAuthStore();
  const t = useTranslations("auth");
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: LoginRequest) => authApi.login(data),
    onSuccess: (res) => {
      setTokens(res.data.access_token, res.data.refresh_token);
      queryClient.invalidateQueries({ queryKey: ["user"] });
      toast.success(t("loginSuccess"));
      router.push("/");
    },
    onError: () => {
      toast.error(t("loginError"));
    },
  });
}

export function useRegister() {
  const t = useTranslations("auth");
  const router = useRouter();

  return useMutation({
    mutationFn: (data: RegisterRequest) => authApi.register(data),
    onSuccess: () => {
      toast.success(t("registerSuccess"));
      router.push("/login");
    },
    onError: () => {
      toast.error(t("registerError"));
    },
  });
}

export function useLogout() {
  const { logout } = useAuthStore();
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: () => {
      logout();
      queryClient.clear();
      router.push("/");
    },
  });
}

export function useForgotPassword() {
  const t = useTranslations("auth");

  return useMutation({
    mutationFn: (data: ForgotPasswordRequest) => authApi.forgotPassword(data),
    onSuccess: () => {
      toast.success(t("resetEmailSent"));
    },
    onError: () => {
      toast.error(t("resetEmailError"));
    },
  });
}

export function useResetPassword() {
  const t = useTranslations("auth");
  const router = useRouter();

  return useMutation({
    mutationFn: (data: ResetPasswordRequest) => authApi.resetPassword(data),
    onSuccess: () => {
      toast.success(t("passwordResetSuccess"));
      router.push("/login");
    },
    onError: () => {
      toast.error(t("passwordResetError"));
    },
  });
}
