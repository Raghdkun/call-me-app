import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CurrencyRate } from '@/types';
import type { Currency } from '@/lib/api/currency';

interface CurrencyState {
  /** Currently selected display currency code */
  displayCurrency: string;
  /** Primary currency for POS (configured by admin) */
  primaryCurrency: string;
  /** Secondary currency shown alongside primary */
  secondaryCurrency: string;
  /** Whether to show dual prices */
  showDualPrices: boolean;
  /** Available currencies fetched from API */
  currencies: Currency[];
  /** Exchange rates keyed by target currency code */
  rates: Record<string, CurrencyRate>;
  /** When rates were last fetched */
  ratesFetchedAt: string | null;
  /** Rate source preference (market / central_bank) */
  rateSource: string;
}

interface CurrencyActions {
  setDisplayCurrency: (code: string) => void;
  setPrimaryCurrency: (code: string) => void;
  setSecondaryCurrency: (code: string) => void;
  setShowDualPrices: (show: boolean) => void;
  setCurrencies: (currencies: Currency[]) => void;
  setRates: (rates: Record<string, CurrencyRate>, fetchedAt?: string) => void;
  setRateSource: (source: string) => void;
  /** Convert amount from one currency to another using cached rates */
  convert: (amount: number, from: string, to: string) => number;
  /** Get the current rate for a target currency */
  getRate: (target: string) => number | null;
  /** Check if cached rates are stale (> 10 min old) */
  isRateStale: () => boolean;
}

export const useCurrencyStore = create<CurrencyState & CurrencyActions>()(
  persist(
    (set, get) => ({
      displayCurrency: 'USD',
      primaryCurrency: 'USD',
      secondaryCurrency: 'SYR',
      showDualPrices: true,
      currencies: [],
      rates: {},
      ratesFetchedAt: null,
      rateSource: 'market',

      setDisplayCurrency: (code) => set({ displayCurrency: code }),
      setPrimaryCurrency: (code) => set({ primaryCurrency: code }),
      setSecondaryCurrency: (code) => set({ secondaryCurrency: code }),
      setShowDualPrices: (show) => set({ showDualPrices: show }),
      setCurrencies: (currencies) => set({ currencies }),
      setRates: (rates, fetchedAt) =>
        set({ rates, ratesFetchedAt: fetchedAt ?? new Date().toISOString() }),
      setRateSource: (source) => set({ rateSource: source }),

      convert: (amount, from, to) => {
        if (from === to) return amount;
        const { rates } = get();

        // Direct rate available
        const directRate = rates[to];
        if (directRate && directRate.base === from) {
          return Math.round(amount * directRate.rate * 100) / 100;
        }

        // Inverse rate
        const inverseRate = rates[from];
        if (inverseRate && inverseRate.base === to) {
          return inverseRate.rate > 0
            ? Math.round((amount / inverseRate.rate) * 100) / 100
            : 0;
        }

        // Both rates exist against USD base — cross convert
        const fromRate = rates[from];
        const toRate = rates[to];
        if (fromRate && toRate) {
          const inBase = fromRate.rate > 0 ? amount / fromRate.rate : 0;
          return Math.round(inBase * toRate.rate * 100) / 100;
        }

        // Fallback: return original amount
        return amount;
      },

      getRate: (target) => {
        const { rates } = get();
        return rates[target]?.rate ?? null;
      },

      isRateStale: () => {
        const { ratesFetchedAt } = get();
        if (!ratesFetchedAt) return true;
        const elapsed = Date.now() - new Date(ratesFetchedAt).getTime();
        return elapsed > 10 * 60 * 1000; // 10 minutes
      },
    }),
    {
      name: 'pos-currency',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        displayCurrency: state.displayCurrency,
        primaryCurrency: state.primaryCurrency,
        secondaryCurrency: state.secondaryCurrency,
        showDualPrices: state.showDualPrices,
        rates: state.rates,
        ratesFetchedAt: state.ratesFetchedAt,
        rateSource: state.rateSource,
      }),
    },
  ),
);
