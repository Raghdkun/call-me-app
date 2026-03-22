"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCartStore } from "@/stores/cartStore";
import { cartApi } from "@/lib/api/cart";
import { useAuthStore } from "@/stores/authStore";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import type { Product, ProductVariant } from "@/types/product";

export function useCart() {
  const store = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();
  const t = useTranslations("cart");

  const addToCart = useMutation({
    mutationFn: async ({
      product,
      variant,
      quantity = 1,
    }: {
      product: Product;
      variant?: ProductVariant;
      quantity?: number;
    }) => {
      store.addItem({
        id: product.id,
        product_id: product.id,
        variant_id: variant?.id ?? null,
        product_name: product.name,
        variant_name: variant?.name ?? null,
        image_url: product.images?.[0]?.url ?? null,
        price: variant?.price ?? product.price,
        quantity,
        stock_quantity: variant?.stock_quantity ?? product.stock_quantity,
        slug: product.slug,
      });
      if (isAuthenticated) {
        await cartApi.addItem({
          product_id: product.id,
          variant_id: variant?.id,
          quantity,
        });
      }
    },
    onSuccess: () => {
      toast.success(t("addedToCart"));
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
    onError: () => {
      toast.error(t("addError"));
    },
  });

  const updateQuantity = useMutation({
    mutationFn: async ({
      productId,
      variantId,
      quantity,
    }: {
      productId: number;
      variantId?: number;
      quantity: number;
    }) => {
      store.updateQuantity(productId, quantity);
      if (isAuthenticated) {
        await cartApi.updateItem(productId, { quantity });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });

  const removeItem = useMutation({
    mutationFn: async ({
      productId,
      variantId,
    }: {
      productId: number;
      variantId?: number;
    }) => {
      store.removeItem(productId);
      if (isAuthenticated) {
        await cartApi.removeItem(productId);
      }
    },
    onSuccess: () => {
      toast.success(t("removedFromCart"));
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });

  const clearCart = useMutation({
    mutationFn: async () => {
      store.clearCart();
      if (isAuthenticated) {
        await cartApi.clear();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });

  return {
    items: store.items,
    itemCount: store.itemCount,
    subtotal: store.subtotal,
    isCartDrawerOpen: store.isOpen,
    toggleCartDrawer: store.toggleDrawer,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
  };
}
