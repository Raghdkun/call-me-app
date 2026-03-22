'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { inventoryApi } from '@/lib/api';
import type { ApiListParams } from '@/types';
import { toast } from 'sonner';

export function useInventory(params?: ApiListParams) {
  return useQuery({
    queryKey: ['admin-inventory', params],
    queryFn: () => inventoryApi.list(params),
  });
}

export const useStockLevels = useInventory;

export function useStockMovements(params?: ApiListParams) {
  return useQuery({
    queryKey: ['admin-stock-movements', params],
    queryFn: () => inventoryApi.movements(params),
  });
}

export function useAdjustStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: number; adjustment: number; reason: string; notes?: string }) =>
      inventoryApi.adjust(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-inventory'] });
      qc.invalidateQueries({ queryKey: ['admin-stock-movements'] });
      toast.success('Stock adjusted');
    },
    onError: () => toast.error('Failed to adjust stock'),
  });
}
