import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock zustand persist middleware to be a no-op in tests
vi.mock('zustand/middleware', async (importOriginal) => {
  const actual = await importOriginal() as Record<string, unknown>;
  return {
    ...actual,
    persist: (fn: (...args: unknown[]) => unknown) => fn,
  };
});

import { useCurrencyStore } from '@/stores/currencyStore';

describe('POS Currency Store', () => {
  beforeEach(() => {
    useCurrencyStore.setState({
      displayCurrency: 'USD',
      primaryCurrency: 'USD',
      secondaryCurrency: 'SYR',
      showDualPrices: true,
      currencies: [],
      rates: {},
      ratesFetchedAt: null,
      rateSource: 'market',
    });
  });

  it('starts with USD as primary currency', () => {
    const state = useCurrencyStore.getState();
    expect(state.primaryCurrency).toBe('USD');
    expect(state.secondaryCurrency).toBe('SYR');
    expect(state.displayCurrency).toBe('USD');
  });

  it('toggles dual prices', () => {
    expect(useCurrencyStore.getState().showDualPrices).toBe(true);
    useCurrencyStore.getState().setShowDualPrices(false);
    expect(useCurrencyStore.getState().showDualPrices).toBe(false);
  });

  it('sets display currency', () => {
    useCurrencyStore.getState().setDisplayCurrency('SYR');
    expect(useCurrencyStore.getState().displayCurrency).toBe('SYR');
  });

  it('sets rate source', () => {
    useCurrencyStore.getState().setRateSource('central_bank');
    expect(useCurrencyStore.getState().rateSource).toBe('central_bank');
  });

  const mockRates = {
    SYR: { base: 'USD', target: 'SYR', rate: 14500, updated_at: new Date().toISOString() },
    USD: { base: 'USD', target: 'USD', rate: 1, updated_at: new Date().toISOString() },
  };

  it('stores exchange rates', () => {
    useCurrencyStore.getState().setRates(mockRates);
    const state = useCurrencyStore.getState();
    expect(state.rates.SYR.rate).toBe(14500);
    expect(state.rates.USD.rate).toBe(1);
    expect(state.ratesFetchedAt).not.toBeNull();
  });

  it('converts USD to SYR', () => {
    useCurrencyStore.getState().setRates(mockRates);
    const result = useCurrencyStore.getState().convert(10, 'USD', 'SYR');
    expect(result).toBe(145000);
  });

  it('converts SYR to USD', () => {
    useCurrencyStore.getState().setRates(mockRates);
    const result = useCurrencyStore.getState().convert(14500, 'SYR', 'USD');
    expect(result).toBeCloseTo(1, 2);
  });

  it('returns same amount for same currency', () => {
    useCurrencyStore.getState().setRates(mockRates);
    const result = useCurrencyStore.getState().convert(100, 'USD', 'USD');
    expect(result).toBe(100);
  });

  it('gets rate for currency', () => {
    useCurrencyStore.getState().setRates(mockRates);
    expect(useCurrencyStore.getState().getRate('SYR')).toBe(14500);
    expect(useCurrencyStore.getState().getRate('USD')).toBe(1);
  });

  it('detects stale rates', () => {
    // Fresh rates — not stale
    useCurrencyStore.getState().setRates(mockRates);
    expect(useCurrencyStore.getState().isRateStale()).toBe(false);

    // Simulate old fetch time (2 hours ago)
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
    useCurrencyStore.setState({ ratesFetchedAt: twoHoursAgo });
    expect(useCurrencyStore.getState().isRateStale()).toBe(true);
  });
});
