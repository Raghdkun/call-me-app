'use client';
import { useQuery } from '@tanstack/react-query';
import { productApi } from '@/lib/api';
import type { ProductQueryParams } from '@/lib/api/products';

export function useProducts(params?: ProductQueryParams) {
  return useQuery({
    queryKey: ['products', params],
    queryFn: () => productApi.getProducts(params),
  });
}

export function useProductByBarcode(barcode: string | null) {
  return useQuery({
    queryKey: ['product', 'barcode', barcode],
    queryFn: () => productApi.getProductByBarcode(barcode!),
    enabled: !!barcode,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => productApi.getCategories(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
