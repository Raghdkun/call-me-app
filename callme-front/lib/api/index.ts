import { api } from './client';
import { ENDPOINTS } from '../constants';
import type { ApiResponse, PaginatedResponse } from '@/types/api';
import type { User, Address } from '@/types/user';
import type { WishlistItem, Notification } from '@/types/theme';
import type { CmsPage } from '@/types/cms';

export const profileApi = {
  get: () =>
    api.get<ApiResponse<User>>(ENDPOINTS.PROFILE),

  update: (data: Partial<User>) =>
    api.put<ApiResponse<User>>(ENDPOINTS.PROFILE_UPDATE, data),

  changePassword: (data: { current_password: string; password: string; password_confirmation: string }) =>
    api.put<ApiResponse<{ message: string }>>(ENDPOINTS.PROFILE_PASSWORD, data),

  uploadAvatar: (formData: FormData) =>
    api.post<ApiResponse<{ avatar_url: string }>>(ENDPOINTS.PROFILE_AVATAR, formData),
};

export const addressApi = {
  list: () =>
    api.get<ApiResponse<Address[]>>(ENDPOINTS.ADDRESSES),

  create: (data: Record<string, unknown>) =>
    api.post<ApiResponse<Address>>(ENDPOINTS.ADDRESSES, data),

  update: (id: number, data: Record<string, unknown>) =>
    api.put<ApiResponse<Address>>(ENDPOINTS.ADDRESS_BY_ID(id), data),

  delete: (id: number) =>
    api.delete(ENDPOINTS.ADDRESS_BY_ID(id)),

  setDefault: (id: number) =>
    api.put<ApiResponse<Address>>(ENDPOINTS.ADDRESS_SET_DEFAULT(id)),
};

export const wishlistApi = {
  list: () =>
    api.get<ApiResponse<WishlistItem[]>>(ENDPOINTS.WISHLIST),

  add: (productId: number) =>
    api.post(ENDPOINTS.WISHLIST_ADD, { product_id: productId }),

  remove: (productId: number) =>
    api.delete(ENDPOINTS.WISHLIST_REMOVE(productId)),

  check: (productId: number) =>
    api.get<ApiResponse<{ in_wishlist: boolean }>>(ENDPOINTS.WISHLIST_CHECK(productId)),
};

export const notificationApi = {
  list: (page = 1) =>
    api.get<PaginatedResponse<Notification>>(ENDPOINTS.NOTIFICATIONS, { page } as Record<string, unknown>),

  markAsRead: (id: number) =>
    api.post(ENDPOINTS.NOTIFICATIONS_MARK_READ(id.toString())),

  markAllAsRead: () =>
    api.post(ENDPOINTS.NOTIFICATIONS_MARK_ALL_READ),

  delete: (id: number) =>
    api.delete(`${ENDPOINTS.NOTIFICATIONS}/${id}`),
};

export const cmsApi = {
  getPage: (slug: string) =>
    api.get<ApiResponse<CmsPage>>(ENDPOINTS.CMS_PAGE(slug)),
};

export const contactApi = {
  submit: (data: { name: string; email: string; phone?: string; subject: string; message: string }) =>
    api.post<ApiResponse<{ message: string }>>(ENDPOINTS.CONTACT, data),
};

export const newsletterApi = {
  subscribe: (email: string) =>
    api.post<ApiResponse<{ message: string }>>(ENDPOINTS.NEWSLETTER_SUBSCRIBE, { email }),
};
