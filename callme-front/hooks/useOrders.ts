"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { orderApi } from "@/lib/api/orders";
import { useAuthStore } from "@/stores/authStore";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

export function useOrders(params?: { page?: number; per_page?: number; status?: string }) {
  const { isAuthenticated } = useAuthStore();
  return useQuery({
    queryKey: ["orders", params],
    queryFn: () => orderApi.list(params),
    enabled: isAuthenticated,
  });
}

export function useOrder(id: string | number) {
  const { isAuthenticated } = useAuthStore();
  return useQuery({
    queryKey: ["order", id],
    queryFn: () => orderApi.getById(Number(id)),
    enabled: isAuthenticated && !!id,
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => orderApi.cancel(Number(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

export function useReorder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => orderApi.reorder(Number(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });
}

export function useShippingMethods() {
  return useQuery({
    queryKey: ["shippingMethods"],
    queryFn: orderApi.getShippingMethods,
    staleTime: 30 * 60 * 1000,
  });
}
