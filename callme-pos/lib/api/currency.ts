import apiClient from './client';
import type { CurrencyRate } from '@/types';

export interface Currency {
  id: string;
  code: string;
  name: string;
  name_ar?: string;
  symbol: string;
  symbol_ar?: string;
  decimal_digits: number;
  is_base: boolean;
  is_active: boolean;
  format?: string;
  position?: 'before' | 'after';
}

export interface ExchangeRateResponse {
  base: string;
  rates: Record<string, CurrencyRate>;
  fetched_at: string;
}

export interface ConvertResponse {
  from: string;
  to: string;
  amount: number;
  converted: number;
  rate: number;
  source: string;
}

export async function getCurrencies(): Promise<Currency[]> {
  const { data } = await apiClient.get('/currencies');
  return data.data ?? data;
}

export async function getExchangeRates(base: string = 'USD'): Promise<ExchangeRateResponse> {
  const { data } = await apiClient.get('/exchange-rates', { params: { base } });
  return data.data ?? data;
}

export async function convertCurrency(
  amount: number,
  from: string,
  to: string,
): Promise<ConvertResponse> {
  const { data } = await apiClient.get('/currencies/convert', {
    params: { amount, from, to },
  });
  return data.data ?? data;
}
