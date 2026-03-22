'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { orderApi } from '@/lib/api';
import type { ApiListParams } from '@/types';
import { toast } from 'sonner';

export function useOrders(params?: ApiListParams) {
  return useQuery({
    queryKey: ['admin-orders', params],
    queryFn: () => orderApi.list(params),
  });
}

export function useOrder(id: number) {
  return useQuery({
    queryKey: ['admin-order', id],
    queryFn: () => orderApi.getById(id).then(r => r.data),
    enabled: id > 0,
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, note }: { id: number; status: string; note?: string }) =>
      orderApi.updateStatus(id, { status, note }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      qc.invalidateQueries({ queryKey: ['admin-order'] });
      toast.success('Order status updated');
    },
    onError: () => toast.error('Failed to update order status'),
  });
}

export function useRefundOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: number; items?: number[]; amount: number; reason: string }) =>
      orderApi.refund(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      qc.invalidateQueries({ queryKey: ['admin-order'] });
      toast.success('Refund processed');
    },
    onError: () => toast.error('Failed to process refund'),
  });
}
