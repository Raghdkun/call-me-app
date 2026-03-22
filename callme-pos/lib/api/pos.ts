import apiClient from './client';
import type {
  ApiResponse,
  PaginatedResponse,
  Shift,
  CashMovement,
  ShiftOpenPayload,
  ShiftClosePayload,
} from '@/types';

export interface ShiftQueryParams {
  page?: number;
  per_page?: number;
  terminal_id?: string;
  status?: 'open' | 'closed';
  date_from?: string;
  date_to?: string;
}

export interface CashMovementPayload {
  type: 'in' | 'out';
  amount: number;
  reason: string;
}

export interface CouponValidationResult {
  valid: boolean;
  discount_type?: 'percentage' | 'fixed';
  discount_value?: number;
  min_order_amount?: number;
  message?: string;
}

export async function openShift(data: ShiftOpenPayload) {
  const response = await apiClient.post<ApiResponse<Shift>>('/pos/shifts', data);
  return response.data;
}

export async function closeShift(shiftId: number, data: ShiftClosePayload) {
  const response = await apiClient.put<ApiResponse<Shift>>(
    `/pos/shifts/${shiftId}/close`,
    data,
  );
  return response.data;
}

export async function getCurrentShift(terminalId: string) {
  const { data } = await apiClient.get<ApiResponse<Shift>>('/pos/shifts/current', {
    params: { terminal_id: terminalId },
  });
  return data;
}

export async function getShiftHistory(params?: ShiftQueryParams) {
  const { data } = await apiClient.get<PaginatedResponse<Shift>>('/pos/shifts', { params });
  return data;
}

export async function addCashMovement(shiftId: number, data: CashMovementPayload) {
  const response = await apiClient.post<ApiResponse<CashMovement>>(
    `/pos/shifts/${shiftId}/cash-movements`,
    data,
  );
  return response.data;
}

export async function validateCoupon(code: string) {
  const response = await apiClient.post<ApiResponse<CouponValidationResult>>(
    '/coupons/validate',
    { code },
  );
  return response.data;
}
