import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Shift, CashMovement } from '@/types';

interface ShiftState {
  currentShift: Shift | null;
}

interface ShiftActions {
  openShift: (shift: Shift) => void;
  closeShift: () => void;
  setShift: (shift: Shift) => void;
  addCashMovement: (movement: CashMovement) => void;
}

interface ShiftGetters {
  isShiftOpen: () => boolean;
}

export const useShiftStore = create<ShiftState & ShiftActions & ShiftGetters>()(
  persist(
    (set, get) => ({
      currentShift: null,

      isShiftOpen: () => get().currentShift?.status === 'open',

      openShift: (shift) => set({ currentShift: shift }),

      closeShift: () => set({ currentShift: null }),

      setShift: (shift) => set({ currentShift: shift }),

      addCashMovement: (movement) =>
        set((state) => {
          if (!state.currentShift) return state;
          return {
            currentShift: {
              ...state.currentShift,
              cash_movements: [...state.currentShift.cash_movements, movement],
            },
          };
        }),
    }),
    {
      name: 'pos-shift',
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);
