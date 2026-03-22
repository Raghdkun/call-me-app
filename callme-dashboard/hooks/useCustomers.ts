'use client';

import { useQuery } from '@tanstack/react-query';
import { customerApi } from '@/lib/api';
import type { ApiListParams } from '@/types';

export function useCustomers(params?: ApiListParams) {
  return useQuery({
    queryKey: ['admin-customers', params],
    queryFn: () => customerApi.list(params),
  });
}

export function useCustomer(id: number) {
  return useQuery({
    queryKey: ['admin-customer', id],
    queryFn: () => customerApi.getById(id).then(r => r.data),
    enabled: id > 0,
  });
}

export function useCustomerOrders(id: number, params?: ApiListParams) {
  return useQuery({
    queryKey: ['admin-customer-orders', id, params],
    queryFn: () => customerApi.orders(id, params),
    enabled: id > 0,
  });
}
