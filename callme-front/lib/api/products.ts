import { api } from './client';
import { ENDPOINTS } from '../constants';
import type { ApiResponse, PaginatedResponse } from '@/types/api';
import type { Product, ProductFilters, Category, Brand, Collection, Review } from '@/types/product';
import type { Slider, Banner, LandingSection } from '@/types/cms';

export const productApi = {
  list: (filters?: ProductFilters) =>
    api.get<PaginatedResponse<Product>>(ENDPOINTS.PRODUCTS, filters as Record<string, unknown>),

  getBySlug: (slug: string) =>
    api.get<ApiResponse<Product>>(ENDPOINTS.PRODUCT_BY_SLUG(slug)),

  search: (query: string, filters?: ProductFilters) =>
    api.get<PaginatedResponse<Product>>(ENDPOINTS.PRODUCTS_SEARCH, { q: query, ...filters } as Record<string, unknown>),

  featured: () =>
    api.get<ApiResponse<Product[]>>(ENDPOINTS.PRODUCTS_FEATURED),
};

export const categoryApi = {
  list: () =>
    api.get<ApiResponse<Category[]>>(ENDPOINTS.CATEGORIES),

  getBySlug: (slug: string) =>
    api.get<ApiResponse<Category & { products: Product[] }>>(ENDPOINTS.CATEGORY_BY_SLUG(slug)),
};

export const brandApi = {
  list: () =>
    api.get<ApiResponse<Brand[]>>(ENDPOINTS.BRANDS),

  getBySlug: (slug: string) =>
    api.get<ApiResponse<Brand & { products: Product[] }>>(ENDPOINTS.BRAND_BY_SLUG(slug)),
};

export const collectionApi = {
  list: () =>
    api.get<ApiResponse<Collection[]>>(ENDPOINTS.COLLECTIONS),

  getBySlug: (slug: string) =>
    api.get<ApiResponse<Collection & { products: Product[] }>>(ENDPOINTS.COLLECTION_BY_SLUG(slug)),
};

export const reviewApi = {
  list: (productId: number, page = 1) =>
    api.get<PaginatedResponse<Review>>(ENDPOINTS.REVIEWS(productId), { page } as Record<string, unknown>),

  create: (productId: number, data: { rating: number; comment: string }) =>
    api.post<ApiResponse<Review>>(ENDPOINTS.REVIEW_CREATE(productId), data),

  markHelpful: (reviewId: number) =>
    api.post(ENDPOINTS.REVIEW_HELPFUL(reviewId)),
};

export const homeApi = {
  sliders: () =>
    api.get<ApiResponse<Slider[]>>(ENDPOINTS.SLIDERS),

  banners: () =>
    api.get<ApiResponse<Banner[]>>(ENDPOINTS.BANNERS),

  landingSections: () =>
    api.get<ApiResponse<LandingSection[]>>(ENDPOINTS.LANDING_SECTIONS),
};
