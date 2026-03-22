import { api } from './client';
import { ENDPOINTS } from '../constants';
import type { ApiResponse, PaginatedResponse } from '@/types/api';
import type { Order, ShippingMethod, CheckoutRequest } from '@/types/order';

export const orderApi = {
  list: (params?: { page?: number; status?: string }) =>
    api.get<PaginatedResponse<Order>>(ENDPOINTS.ORDERS, params as Record<string, unknown>),

  getById: (id: number) =>
    api.get<ApiResponse<Order>>(ENDPOINTS.ORDER_BY_ID(id)),

  cancel: (id: number) =>
    api.post<ApiResponse<Order>>(ENDPOINTS.ORDER_CANCEL(id)),

  reorder: (id: number) =>
    api.post<ApiResponse<{ message: string }>>(ENDPOINTS.ORDER_REORDER(id)),

  checkout: (data: CheckoutRequest) =>
    api.post<ApiResponse<Order>>(ENDPOINTS.CHECKOUT, data),

  getShippingMethods: () =>
    api.get<ApiResponse<ShippingMethod[]>>(ENDPOINTS.SHIPPING_METHODS),

  createPaymentIntent: (amount: number) =>
    api.post<ApiResponse<{ client_secret: string }>>(ENDPOINTS.PAYMENT_INTENT, { amount }),
};
