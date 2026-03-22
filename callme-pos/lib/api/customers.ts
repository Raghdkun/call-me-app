import apiClient from './client';
import type { ApiResponse, PaginatedResponse, Customer } from '@/types';

export async function searchCustomers(query: string) {
  const { data } = await apiClient.get<PaginatedResponse<Customer>>('/customers', {
    params: { search: query },
  });
  return data;
}

export async function getCustomer(id: number) {
  const { data } = await apiClient.get<ApiResponse<Customer>>(`/customers/${id}`);
  return data;
}
