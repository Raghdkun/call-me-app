"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { productApi, categoryApi, brandApi, reviewApi, homeApi } from "@/lib/api/products";
import type { ProductFilters } from "@/types/product";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

export function useProducts(filters?: ProductFilters) {
  return useQuery({
    queryKey: ["products", filters],
    queryFn: () => productApi.list(filters),
    staleTime: 5 * 60 * 1000,
  });
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: ["product", slug],
    queryFn: () => productApi.getBySlug(slug),
    enabled: !!slug,
  });
}

export function useFeaturedProducts() {
  return useQuery({
    queryKey: ["products", "featured"],
    queryFn: productApi.featured,
    staleTime: 10 * 60 * 1000,
  });
}

export function useProductSearch(query: string) {
  return useQuery({
    queryKey: ["products", "search", query],
    queryFn: () => productApi.search(query),
    enabled: query.length >= 2,
    staleTime: 2 * 60 * 1000,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: categoryApi.list,
    staleTime: 30 * 60 * 1000,
  });
}

export function useCategory(slug: string) {
  return useQuery({
    queryKey: ["category", slug],
    queryFn: () => categoryApi.getBySlug(slug),
    enabled: !!slug,
  });
}

export function useBrands() {
  return useQuery({
    queryKey: ["brands"],
    queryFn: brandApi.list,
    staleTime: 30 * 60 * 1000,
  });
}

export function useBrand(slug: string) {
  return useQuery({
    queryKey: ["brand", slug],
    queryFn: () => brandApi.getBySlug(slug),
    enabled: !!slug,
  });
}

export function useProductReviews(productId: number) {
  return useQuery({
    queryKey: ["reviews", productId],
    queryFn: () => reviewApi.list(productId),
    enabled: !!productId,
  });
}

export function useCreateReview(productId: number) {
  const queryClient = useQueryClient();
  const t = useTranslations("review");

  return useMutation({
    mutationFn: (data: { rating: number; comment: string }) =>
      reviewApi.create(productId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", productId] });
      queryClient.invalidateQueries({ queryKey: ["product"] });
      toast.success(t("submitted"));
    },
    onError: () => {
      toast.error(t("submitError"));
    },
  });
}

export function useSliders() {
  return useQuery({
    queryKey: ["sliders"],
    queryFn: homeApi.sliders,
    staleTime: 10 * 60 * 1000,
  });
}

export function useBanners() {
  return useQuery({
    queryKey: ["banners"],
    queryFn: homeApi.banners,
    staleTime: 10 * 60 * 1000,
  });
}

export function useLandingSections() {
  return useQuery({
    queryKey: ["landingSections"],
    queryFn: homeApi.landingSections,
    staleTime: 10 * 60 * 1000,
  });
}
