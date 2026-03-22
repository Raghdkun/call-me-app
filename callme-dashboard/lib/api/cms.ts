import apiClient, { ENDPOINTS } from './client';
import type { ApiResponse, PaginatedResponse, ApiListParams, Banner, Slider, CmsPage, MediaFile } from '@/types';

export const bannerApi = {
  list: (params?: ApiListParams) =>
    apiClient.get<PaginatedResponse<Banner>>(ENDPOINTS.CMS_BANNERS, { params }).then((r) => r.data),

  getById: (id: number) =>
    apiClient.get<ApiResponse<Banner>>(`${ENDPOINTS.CMS_BANNERS}/${id}`).then((r) => r.data),

  create: (data: Record<string, unknown>) =>
    apiClient.post<ApiResponse<Banner>>(ENDPOINTS.CMS_BANNERS, data).then((r) => r.data),

  update: (id: number, data: Record<string, unknown>) =>
    apiClient.put<ApiResponse<Banner>>(`${ENDPOINTS.CMS_BANNERS}/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    apiClient.delete(`${ENDPOINTS.CMS_BANNERS}/${id}`).then((r) => r.data),
};

export const sliderApi = {
  list: (params?: ApiListParams) =>
    apiClient.get<PaginatedResponse<Slider>>(ENDPOINTS.CMS_SLIDERS, { params }).then((r) => r.data),

  getById: (id: number) =>
    apiClient.get<ApiResponse<Slider>>(`${ENDPOINTS.CMS_SLIDERS}/${id}`).then((r) => r.data),

  create: (data: Record<string, unknown>) =>
    apiClient.post<ApiResponse<Slider>>(ENDPOINTS.CMS_SLIDERS, data).then((r) => r.data),

  update: (id: number, data: Record<string, unknown>) =>
    apiClient.put<ApiResponse<Slider>>(`${ENDPOINTS.CMS_SLIDERS}/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    apiClient.delete(`${ENDPOINTS.CMS_SLIDERS}/${id}`).then((r) => r.data),
};

export const cmsPageApi = {
  list: (params?: ApiListParams) =>
    apiClient.get<PaginatedResponse<CmsPage>>(ENDPOINTS.CMS_PAGES, { params }).then((r) => r.data),

  getById: (id: number) =>
    apiClient.get<ApiResponse<CmsPage>>(`${ENDPOINTS.CMS_PAGES}/${id}`).then((r) => r.data),

  create: (data: Record<string, unknown>) =>
    apiClient.post<ApiResponse<CmsPage>>(ENDPOINTS.CMS_PAGES, data).then((r) => r.data),

  update: (id: number, data: Record<string, unknown>) =>
    apiClient.put<ApiResponse<CmsPage>>(`${ENDPOINTS.CMS_PAGES}/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    apiClient.delete(`${ENDPOINTS.CMS_PAGES}/${id}`).then((r) => r.data),
};

export const landingApi = {
  get: () =>
    apiClient.get<ApiResponse<CmsPage>>(ENDPOINTS.CMS_LANDING).then((r) => r.data),

  update: (data: Record<string, unknown>) =>
    apiClient.put<ApiResponse<CmsPage>>(ENDPOINTS.CMS_LANDING, data).then((r) => r.data),
};

export const mediaApi = {
  list: (params?: ApiListParams) =>
    apiClient.get<PaginatedResponse<MediaFile>>(ENDPOINTS.CMS_MEDIA, { params }).then((r) => r.data),

  upload: (data: FormData) =>
    apiClient.post<ApiResponse<MediaFile>>(ENDPOINTS.CMS_MEDIA, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data),

  delete: (id: number) =>
    apiClient.delete(`${ENDPOINTS.CMS_MEDIA}/${id}`).then((r) => r.data),
};
