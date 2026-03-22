'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productApi, categoryApi, brandApi, collectionApi, reviewApi } from '@/lib/api';
import type { ApiListParams } from '@/types';
import { toast } from 'sonner';

export function useProducts(params?: ApiListParams) {
  return useQuery({
    queryKey: ['admin-products', params],
    queryFn: () => productApi.list(params),
  });
}

export function useProduct(id: number) {
  return useQuery({
    queryKey: ['admin-product', id],
    queryFn: () => productApi.getById(id).then(r => r.data),
    enabled: id > 0,
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => productApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('Product created');
    },
    onError: () => toast.error('Failed to create product'),
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Record<string, unknown> }) => productApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      qc.invalidateQueries({ queryKey: ['admin-product'] });
      toast.success('Product updated');
    },
    onError: () => toast.error('Failed to update product'),
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => productApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('Product deleted');
    },
    onError: () => toast.error('Failed to delete product'),
  });
}

export function useBulkProductAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ action, ids }: { action: string; ids: number[] }) => productApi.bulkAction(action, ids),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('Action completed');
    },
  });
}

// Categories
export function useCategories(params?: ApiListParams) {
  return useQuery({ queryKey: ['admin-categories', params], queryFn: () => categoryApi.list(params) });
}

export function useCategoryTree() {
  return useQuery({ queryKey: ['admin-category-tree'], queryFn: () => categoryApi.tree() });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => categoryApi.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-categories'] }); qc.invalidateQueries({ queryKey: ['admin-category-tree'] }); toast.success('Category created'); },
  });
}

export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Record<string, unknown> }) => categoryApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-categories'] }); qc.invalidateQueries({ queryKey: ['admin-category-tree'] }); toast.success('Category updated'); },
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => categoryApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-categories'] }); qc.invalidateQueries({ queryKey: ['admin-category-tree'] }); toast.success('Category deleted'); },
  });
}

// Brands
export function useBrands(params?: ApiListParams) {
  return useQuery({ queryKey: ['admin-brands', params], queryFn: () => brandApi.list(params) });
}

export function useCreateBrand() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => brandApi.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-brands'] }); toast.success('Brand created'); },
  });
}

export function useUpdateBrand() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Record<string, unknown> }) => brandApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-brands'] }); toast.success('Brand updated'); },
  });
}

export function useDeleteBrand() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => brandApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-brands'] }); toast.success('Brand deleted'); },
  });
}

// Collections
export function useCollections(params?: ApiListParams) {
  return useQuery({ queryKey: ['admin-collections', params], queryFn: () => collectionApi.list(params) });
}

export function useCollection(id: number) {
  return useQuery({ queryKey: ['admin-collection', id], queryFn: () => collectionApi.getById(id).then(r => r.data), enabled: id > 0 });
}

export function useCreateCollection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => collectionApi.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-collections'] }); toast.success('Collection created'); },
  });
}

export function useUpdateCollection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Record<string, unknown> }) => collectionApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-collections'] }); toast.success('Collection updated'); },
  });
}

export function useDeleteCollection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => collectionApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-collections'] }); toast.success('Collection deleted'); },
  });
}

// Reviews
export function useReviews(params?: ApiListParams) {
  return useQuery({ queryKey: ['admin-reviews', params], queryFn: () => reviewApi.list(params) });
}

export function useApproveReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => reviewApi.approve(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-reviews'] }); toast.success('Review approved'); },
  });
}

export function useRejectReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => reviewApi.reject(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-reviews'] }); toast.success('Review rejected'); },
  });
}

export function useDeleteReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => reviewApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-reviews'] }); toast.success('Review deleted'); },
  });
}
