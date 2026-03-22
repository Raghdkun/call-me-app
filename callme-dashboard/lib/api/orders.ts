import apiClient, { ENDPOINTS } from './client';
import type { ApiResponse, PaginatedResponse, ApiListParams, Order } from '@/types';

export const orderApi = {
  list: (params?: ApiListParams) =>
    apiClient.get<PaginatedResponse<Order>>(ENDPOINTS.ORDERS, { params }).then((r) => r.data),

  getById: (id: number) =>
    apiClient.get<ApiResponse<Order>>(`${ENDPOINTS.ORDERS}/${id}`).then((r) => r.data),

  updateStatus: (id: number, data: { status: string; note?: string }) =>
    apiClient.put(`${ENDPOINTS.ORDERS}/${id}/status`, data).then((r) => r.data),

  refund: (id: number, data: { items?: number[]; amount: number; reason: string }) =>
    apiClient.post(`${ENDPOINTS.ORDERS}/${id}/refund`, data).then((r) => r.data),

  timeline: (id: number) =>
    apiClient.get(`${ENDPOINTS.ORDERS}/${id}/timeline`).then((r) => r.data),
};
