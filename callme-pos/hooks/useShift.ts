'use client';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useShiftStore } from '@/stores/shiftStore';
import { posApi } from '@/lib/api';
import type { ShiftOpenPayload, ShiftClosePayload } from '@/types';
import type { ShiftQueryParams, CashMovementPayload } from '@/lib/api/pos';

export function useCurrentShift() {
  const { currentShift, isShiftOpen } = useShiftStore();
  return { currentShift, isShiftOpen: isShiftOpen() };
}

export function useOpenShift() {
  const { openShift } = useShiftStore();

  return useMutation({
    mutationFn: (payload: ShiftOpenPayload) => posApi.openShift(payload),
    onSuccess: (response) => {
      openShift(response.data);
    },
  });
}

export function useCloseShift() {
  const { currentShift, closeShift } = useShiftStore();

  return useMutation({
    mutationFn: (payload: ShiftClosePayload) => {
      if (!currentShift) throw new Error('No open shift');
      return posApi.closeShift(currentShift.id, payload);
    },
    onSuccess: () => {
      closeShift();
    },
  });
}

export function useCashMovement() {
  const { currentShift, addCashMovement } = useShiftStore();

  return useMutation({
    mutationFn: (payload: CashMovementPayload) => {
      if (!currentShift) throw new Error('No open shift');
      return posApi.addCashMovement(currentShift.id, payload);
    },
    onSuccess: (response) => {
      addCashMovement(response.data);
    },
  });
}

export function useShiftHistory(params?: ShiftQueryParams) {
  return useQuery({
    queryKey: ['shifts', params],
    queryFn: () => posApi.getShiftHistory(params),
  });
}
