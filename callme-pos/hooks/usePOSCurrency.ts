'use client';

import { useCallback, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from 'next-intl';
import { useCurrencyStore } from '@/stores/currencyStore';
import { currencyApi } from '@/lib/api';
import { db } from '@/lib/db';

/**
 * POS-specific currency hook providing conversion, formatting,
 * auto-refresh, and offline-fallback via Dexie cache.
 */
export function usePOSCurrency() {
  const locale = useLocale();
  const store = useCurrencyStore();

  // Fetch currencies from API (stale after 5 min)
  const currenciesQuery = useQuery({
    queryKey: ['pos', 'currencies'],
    queryFn: async () => {
      const currencies = await currencyApi.getCurrencies();
      store.setCurrencies(currencies);
      // Cache to Dexie for offline use
      try {
        await db.settings.put({ key: 'currencies', value: JSON.stringify(currencies) });
      } catch {}
      return currencies;
    },
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  // Fetch exchange rates (auto-refresh every 5 min)
  const ratesQuery = useQuery({
    queryKey: ['pos', 'exchange-rates'],
    queryFn: async () => {
      const data = await currencyApi.getExchangeRates('USD');
      store.setRates(data.rates, data.fetched_at);
      // Cache to Dexie for offline use
      try {
        await db.settings.put({ key: 'exchange_rates', value: JSON.stringify(data) });
      } catch {}
      return data;
    },
    staleTime: 5 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  // Load cached rates from Dexie on mount (offline fallback)
  useEffect(() => {
    async function loadCachedRates() {
      if (Object.keys(store.rates).length > 0) return;
      try {
        const cached = await db.settings.get('exchange_rates');
        if (cached?.value) {
          const data = JSON.parse(cached.value);
          store.setRates(data.rates, data.fetched_at);
        }
        const cachedCurrencies = await db.settings.get('currencies');
        if (cachedCurrencies?.value) {
          store.setCurrencies(JSON.parse(cachedCurrencies.value));
        }
      } catch {}
    }
    loadCachedRates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Convert amount between currencies using cached rates */
  const convert = useCallback(
    (amount: number, from: string, to: string): number => {
      return store.convert(amount, from, to);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [store.rates],
  );

  /** Convert USD to SYR */
  const toSYR = useCallback(
    (usdAmount: number): number => convert(usdAmount, 'USD', 'SYR'),
    [convert],
  );

  /** Convert SYR to USD */
  const toUSD = useCallback(
    (syrAmount: number): number => convert(syrAmount, 'SYR', 'USD'),
    [convert],
  );

  /** Format amount as SYR (0 decimals, symbol after) */
  const formatSYR = useCallback(
    (amount: number): string => {
      if (locale === 'ar') {
        const formatted = Math.round(amount).toLocaleString('ar-SA');
        return `${formatted} ل.س`;
      }
      return `${Math.round(amount).toLocaleString('en-US')} ل.س`;
    },
    [locale],
  );

  /** Format amount as USD (2 decimals, symbol before) */
  const formatUSD = useCallback(
    (amount: number): string => {
      if (locale === 'ar') {
        return `${amount.toLocaleString('ar-SA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`;
      }
      return `$${amount.toFixed(2)}`;
    },
    [locale],
  );

  /** Format amount in any currency using its config */
  const formatPrice = useCallback(
    (amount: number, currencyCode: string = store.displayCurrency): string => {
      const currency = store.currencies.find((c) => c.code === currencyCode);
      if (!currency) {
        // Fallback to basic format
        return currencyCode === 'SYR' ? formatSYR(amount) : formatUSD(amount);
      }

      const digits = currency.decimal_digits;
      const symbol = locale === 'ar' && currency.symbol_ar ? currency.symbol_ar : currency.symbol;
      const loc = locale === 'ar' ? 'ar-SA' : 'en-US';
      const formatted = amount.toLocaleString(loc, {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      });

      const position = currency.position ?? (currency.code === 'USD' ? 'before' : 'after');
      return position === 'before' ? `${symbol}${formatted}` : `${formatted} ${symbol}`;
    },
    [locale, store.displayCurrency, store.currencies, formatSYR, formatUSD],
  );

  /** Refresh rates manually */
  const refreshRates = useCallback(() => {
    ratesQuery.refetch();
  }, [ratesQuery]);

  const syrRate = store.getRate('SYR');
  const currentRate = syrRate ?? 0;

  return {
    // State
    displayCurrency: store.displayCurrency,
    primaryCurrency: store.primaryCurrency,
    secondaryCurrency: store.secondaryCurrency,
    showDualPrices: store.showDualPrices,
    currencies: store.currencies,
    currentRate,
    rateSource: store.rateSource,
    lastUpdated: store.ratesFetchedAt,
    isRateStale: store.isRateStale(),
    isLoading: ratesQuery.isLoading || currenciesQuery.isLoading,

    // Conversion
    convert,
    toSYR,
    toUSD,

    // Formatting
    formatSYR,
    formatUSD,
    formatPrice,

    // Actions
    refreshRates,
    setDisplayCurrency: store.setDisplayCurrency,
    setRateSource: store.setRateSource,
    setShowDualPrices: store.setShowDualPrices,
  };
}
