"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useAppStore } from "@/stores/appStore";
import { currencyApi } from "@/lib/api/theme";
import type { Currency, CurrencyRates } from "@/types/theme";
import { useQuery } from "@tanstack/react-query";

export function useDebounce<T>(value: T, delay = 300): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    setMatches(media.matches);

    const listener = (e: MediaQueryListEvent) => setMatches(e.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [query]);

  return matches;
}

export function useIsMobile(): boolean {
  return useMediaQuery("(max-width: 768px)");
}

export function useIsDesktop(): boolean {
  return useMediaQuery("(min-width: 1024px)");
}

export function useCurrencies() {
  return useQuery<{ data: Currency[] }>({
    queryKey: ["currencies"],
    queryFn: currencyApi.list,
    staleTime: 60 * 60 * 1000,
  });
}

export function useCurrencyRates() {
  return useQuery<{ data: CurrencyRates }>({
    queryKey: ["currencyRates"],
    queryFn: () => currencyApi.rates(),
    staleTime: 60 * 60 * 1000,
  });
}

export function usePriceFormatter() {
  const { displayCurrency } = useAppStore();
  const { data: ratesData } = useCurrencyRates();

  return useCallback(
    (price: number, originalCurrency = "SAR") => {
      if (!ratesData?.data?.rates || displayCurrency === originalCurrency) {
        return `${price.toFixed(2)} ${displayCurrency}`;
      }
      const rates = ratesData.data.rates;
      const fromRate = rates[originalCurrency]?.rate || 1;
      const toRate = rates[displayCurrency]?.rate || 1;
      const convertedPrice = (price / fromRate) * toRate;
      return `${convertedPrice.toFixed(2)} ${displayCurrency}`;
    },
    [displayCurrency, ratesData]
  );
}

export function useClickOutside(
  ref: React.RefObject<HTMLElement | null>,
  callback: () => void
) {
  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        callback();
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [ref, callback]);
}

export function useScrollLock(lock: boolean) {
  useEffect(() => {
    if (lock) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [lock]);
}

export function useIntersectionObserver(
  callback: () => void,
  options?: IntersectionObserverInit
) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        callback();
      }
    }, options);

    observer.observe(el);
    return () => observer.disconnect();
  }, [callback, options]);

  return ref;
}
