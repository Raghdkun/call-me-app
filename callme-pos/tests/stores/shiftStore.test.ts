import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock zustand persist middleware to be a no-op in tests
vi.mock('zustand/middleware', async (importOriginal) => {
  const actual = await importOriginal() as Record<string, unknown>;
  return {
    ...actual,
    persist: (fn: (...args: unknown[]) => unknown) => fn,
  };
});

import { useShiftStore } from '@/stores/shiftStore';
import type { Shift, CashMovement } from '@/types';

const mockShift: Shift = {
  id: 1,
  user_id: 1,
  opened_at: '2024-01-15T08:00:00Z',
  closed_at: null,
  opening_balance: 100,
  closing_balance: null,
  expected_balance: null,
  status: 'open',
  notes: null,
  cash_movements: [],
  total_sales: 0,
  total_orders: 0,
};

describe('POS Shift Store', () => {
  beforeEach(() => {
    useShiftStore.setState({
      currentShift: null,
    });
  });

  it('starts with no shift', () => {
    expect(useShiftStore.getState().currentShift).toBeNull();
  });

  it('reports shift not open when no shift', () => {
    expect(useShiftStore.getState().isShiftOpen()).toBe(false);
  });

  it('opens a shift', () => {
    useShiftStore.getState().openShift(mockShift);
    const state = useShiftStore.getState();
    expect(state.currentShift).not.toBeNull();
    expect(state.currentShift?.id).toBe(1);
    expect(state.currentShift?.status).toBe('open');
  });

  it('reports shift is open', () => {
    useShiftStore.getState().openShift(mockShift);
    expect(useShiftStore.getState().isShiftOpen()).toBe(true);
  });

  it('closes a shift', () => {
    useShiftStore.getState().openShift(mockShift);
    useShiftStore.getState().closeShift();
    expect(useShiftStore.getState().currentShift).toBeNull();
  });

  it('reports shift not open after close', () => {
    useShiftStore.getState().openShift(mockShift);
    useShiftStore.getState().closeShift();
    expect(useShiftStore.getState().isShiftOpen()).toBe(false);
  });

  it('sets a shift directly', () => {
    const updatedShift = { ...mockShift, total_sales: 500, total_orders: 10 };
    useShiftStore.getState().setShift(updatedShift);
    const state = useShiftStore.getState();
    expect(state.currentShift?.total_sales).toBe(500);
    expect(state.currentShift?.total_orders).toBe(10);
  });

  it('adds a cash movement', () => {
    useShiftStore.getState().openShift(mockShift);

    const movement: CashMovement = {
      id: 1,
      shift_id: 1,
      type: 'cash_in',
      amount: 50,
      reason: 'Change fund',
      created_at: '2024-01-15T09:00:00Z',
    };

    useShiftStore.getState().addCashMovement(movement);
    const shift = useShiftStore.getState().currentShift;
    expect(shift?.cash_movements).toHaveLength(1);
    expect(shift?.cash_movements[0].amount).toBe(50);
    expect(shift?.cash_movements[0].type).toBe('cash_in');
  });

  it('adds multiple cash movements', () => {
    useShiftStore.getState().openShift(mockShift);

    const m1: CashMovement = {
      id: 1, shift_id: 1, type: 'cash_in', amount: 50,
      reason: 'Change', created_at: '2024-01-15T09:00:00Z',
    };
    const m2: CashMovement = {
      id: 2, shift_id: 1, type: 'cash_out', amount: 20,
      reason: 'Expense', created_at: '2024-01-15T10:00:00Z',
    };

    useShiftStore.getState().addCashMovement(m1);
    useShiftStore.getState().addCashMovement(m2);

    const shift = useShiftStore.getState().currentShift;
    expect(shift?.cash_movements).toHaveLength(2);
  });

  it('does not add movement when no shift open', () => {
    const movement: CashMovement = {
      id: 1, shift_id: 1, type: 'cash_in', amount: 50,
      reason: 'Test', created_at: '2024-01-15T09:00:00Z',
    };
    useShiftStore.getState().addCashMovement(movement);
    expect(useShiftStore.getState().currentShift).toBeNull();
  });
});
