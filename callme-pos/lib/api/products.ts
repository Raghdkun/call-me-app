import apiClient from './client';
import type {
  ApiResponse,
  PaginatedResponse,
  Product,
  Category,
} from '@/types';

export interface ProductQueryParams {
  page?: number;
  per_page?: number;
  category_id?: number;
  search?: string;
  status?: string;
  sort_by?: string;
  sort_dir?: 'asc' | 'desc';
}

export async function getProducts(params?: ProductQueryParams) {
  const { data } = await apiClient.get<PaginatedResponse<Product>>('/products', { params });
  return data;
}

export async function getProduct(id: number) {
  const { data } = await apiClient.get<ApiResponse<Product>>(`/products/${id}`);
  return data;
}

export async function getProductByBarcode(barcode: string) {
  const { data } = await apiClient.get<PaginatedResponse<Product>>('/products', {
    params: { barcode },
  });
  return data;
}

export async function getAllProducts() {
  const { data } = await apiClient.get<PaginatedResponse<Product>>('/products', {
    params: { per_page: 'all' },
  });
  return data;
}

export async function getCategories() {
  const { data } = await apiClient.get<ApiResponse<Category[]>>('/categories');
  return data;
}
