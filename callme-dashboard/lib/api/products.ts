import apiClient, { ENDPOINTS } from './client';
import type { ApiResponse, PaginatedResponse, ApiListParams, Product, Category, Brand, Collection, Review } from '@/types';

export const productApi = {
  list: (params?: ApiListParams) =>
    apiClient.get<PaginatedResponse<Product>>(ENDPOINTS.PRODUCTS, { params }).then((r) => r.data),

  getById: (id: number) =>
    apiClient.get<ApiResponse<Product>>(`${ENDPOINTS.PRODUCTS}/${id}`).then((r) => r.data),

  create: (data: Record<string, unknown>) =>
    apiClient.post<ApiResponse<Product>>(ENDPOINTS.PRODUCTS, data).then((r) => r.data),

  update: (id: number, data: Record<string, unknown>) =>
    apiClient.put<ApiResponse<Product>>(`${ENDPOINTS.PRODUCTS}/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    apiClient.delete(`${ENDPOINTS.PRODUCTS}/${id}`).then((r) => r.data),

  bulkAction: (action: string, ids: number[]) =>
    apiClient.post(ENDPOINTS.PRODUCTS_BULK, { action, ids }).then((r) => r.data),

  import: (data: FormData) =>
    apiClient.post(ENDPOINTS.PRODUCTS_IMPORT, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data),
};

export const categoryApi = {
  list: (params?: ApiListParams) =>
    apiClient.get<PaginatedResponse<Category>>(ENDPOINTS.CATEGORIES, { params }).then((r) => r.data),

  tree: () =>
    apiClient.get<ApiResponse<Category[]>>(ENDPOINTS.CATEGORIES_TREE).then((r) => r.data),

  create: (data: Record<string, unknown>) =>
    apiClient.post<ApiResponse<Category>>(ENDPOINTS.CATEGORIES, data).then((r) => r.data),

  update: (id: number, data: Record<string, unknown>) =>
    apiClient.put<ApiResponse<Category>>(`${ENDPOINTS.CATEGORIES}/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    apiClient.delete(`${ENDPOINTS.CATEGORIES}/${id}`).then((r) => r.data),
};

export const brandApi = {
  list: (params?: ApiListParams) =>
    apiClient.get<PaginatedResponse<Brand>>(ENDPOINTS.BRANDS, { params }).then((r) => r.data),

  getById: (id: number) =>
    apiClient.get<ApiResponse<Brand>>(`${ENDPOINTS.BRANDS}/${id}`).then((r) => r.data),

  create: (data: Record<string, unknown>) =>
    apiClient.post<ApiResponse<Brand>>(ENDPOINTS.BRANDS, data).then((r) => r.data),

  update: (id: number, data: Record<string, unknown>) =>
    apiClient.put<ApiResponse<Brand>>(`${ENDPOINTS.BRANDS}/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    apiClient.delete(`${ENDPOINTS.BRANDS}/${id}`).then((r) => r.data),
};

export const collectionApi = {
  list: (params?: ApiListParams) =>
    apiClient.get<PaginatedResponse<Collection>>(ENDPOINTS.COLLECTIONS, { params }).then((r) => r.data),

  getById: (id: number) =>
    apiClient.get<ApiResponse<Collection>>(`${ENDPOINTS.COLLECTIONS}/${id}`).then((r) => r.data),

  create: (data: Record<string, unknown>) =>
    apiClient.post<ApiResponse<Collection>>(ENDPOINTS.COLLECTIONS, data).then((r) => r.data),

  update: (id: number, data: Record<string, unknown>) =>
    apiClient.put<ApiResponse<Collection>>(`${ENDPOINTS.COLLECTIONS}/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    apiClient.delete(`${ENDPOINTS.COLLECTIONS}/${id}`).then((r) => r.data),
};

export const reviewApi = {
  list: (params?: ApiListParams) =>
    apiClient.get<PaginatedResponse<Review>>(ENDPOINTS.REVIEWS, { params }).then((r) => r.data),

  approve: (id: number) =>
    apiClient.patch(`${ENDPOINTS.REVIEWS}/${id}/approve`).then((r) => r.data),

  reject: (id: number) =>
    apiClient.patch(`${ENDPOINTS.REVIEWS}/${id}/reject`).then((r) => r.data),

  delete: (id: number) =>
    apiClient.delete(`${ENDPOINTS.REVIEWS}/${id}`).then((r) => r.data),
};
