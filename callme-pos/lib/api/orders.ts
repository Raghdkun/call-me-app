import apiClient from './client';
import type {
  ApiResponse,
  PaginatedResponse,
  Order,
  ReturnRequest,
  ReturnResult,
} from '@/types';

export interface OrderQueryParams {
  page?: number;
  per_page?: number;
  status?: string;
  payment_status?: string;
  date_from?: string;
  date_to?: string;
  search?: string;
}

export interface CreateOrderPayload {
  items: {
    product_id: number;
    variant_id?: number;
    quantity: number;
    unit_price: number;
    discount_amount?: number;
    note?: string;
  }[];
  customer_id?: number;
  payments: {
    method: 'cash' | 'card' | 'store_credit';
    amount: number;
    reference?: string;
    tendered?: number;
    change?: number;
  }[];
  discount_type?: 'percentage' | 'fixed' | 'coupon';
  discount_value?: number;
  coupon_code?: string;
  notes?: string;
  terminal_id?: string;
  shift_id?: number;
}

export async function createOrder(data: CreateOrderPayload) {
  const response = await apiClient.post<ApiResponse<Order>>('/orders', data);
  return response.data;
}

export async function getOrders(params?: OrderQueryParams) {
  const { data } = await apiClient.get<PaginatedResponse<Order>>('/orders', { params });
  return data;
}

export async function getOrder(id: number) {
  const { data } = await apiClient.get<ApiResponse<Order>>(`/orders/${id}`);
  return data;
}

export async function getOrderByNumber(orderNumber: string) {
  const { data } = await apiClient.get<PaginatedResponse<Order>>('/orders', {
    params: { order_number: orderNumber },
  });
  return data;
}

export async function processReturn(orderId: number, data: ReturnRequest) {
  const response = await apiClient.post<ApiResponse<ReturnResult>>(
    `/orders/${orderId}/returns`,
    data,
  );
  return response.data;
}
