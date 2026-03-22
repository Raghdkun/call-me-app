import apiClient, { ENDPOINTS } from './client';
import type { ApiResponse, PaginatedResponse, ApiListParams, Customer, Order } from '@/types';

export const customerApi = {
  list: (params?: ApiListParams) =>
    apiClient.get<PaginatedResponse<Customer>>(ENDPOINTS.CUSTOMERS, { params }).then((r) => r.data),

  getById: (id: number) =>
    apiClient.get<ApiResponse<Customer>>(`${ENDPOINTS.CUSTOMERS}/${id}`).then((r) => r.data),

  orders: (id: number, params?: ApiListParams) =>
    apiClient.get<PaginatedResponse<Order>>(`${ENDPOINTS.CUSTOMERS}/${id}/orders`, { params }).then((r) => r.data),
};
