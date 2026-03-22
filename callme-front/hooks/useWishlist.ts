"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { wishlistApi } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

export function useWishlist() {
  const { isAuthenticated } = useAuthStore();
  return useQuery({
    queryKey: ["wishlist"],
    queryFn: wishlistApi.list,
    enabled: isAuthenticated,
  });
}

export function useToggleWishlist() {
  const queryClient = useQueryClient();
  const t = useTranslations("wishlist");

  return useMutation({
    mutationFn: async (productId: number) => {
      // Check if already in wishlist to toggle
      const current = queryClient.getQueryData<{ data: Array<{ product_id: number }> }>(["wishlist"]);
      const isInWishlist = current?.data?.some((item) => item.product_id === productId);
      if (isInWishlist) {
        return wishlistApi.remove(productId);
      }
      return wishlistApi.add(productId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
    onError: () => {
      toast.error(t("toggleError"));
    },
  });
}

export function useIsInWishlist(productId: number): boolean {
  const { data } = useWishlist();
  if (!data?.data) return false;
  return data.data.some(
    (item: { product_id: number }) => item.product_id === productId
  );
}
