import { api } from './client';
import { ENDPOINTS } from '../constants';
import type { ApiResponse } from '@/types/api';
import type { ThemeConfig, AppMetadata, Currency, CurrencyRates, FeatureToggle } from '@/types/theme';

export const themeApi = {
  getConfig: () =>
    api.get<ApiResponse<ThemeConfig>>(ENDPOINTS.THEME),

  getMetadata: () =>
    api.get<ApiResponse<AppMetadata>>(ENDPOINTS.APP_METADATA),
};

export const currencyApi = {
  list: () =>
    api.get<ApiResponse<Currency[]>>(ENDPOINTS.CURRENCIES),

  rates: (base?: string) =>
    api.get<ApiResponse<CurrencyRates>>(ENDPOINTS.CURRENCY_RATES, base ? { base } : undefined),

  convert: (from: string, to: string, amount: number, lock?: boolean) =>
    api.get<ApiResponse<{ converted_amount: number; rate: number }>>(
      ENDPOINTS.CURRENCY_CONVERT,
      { from, to, amount, lock } as Record<string, unknown>
    ),
};

export const featureApi = {
  list: () =>
    api.get<ApiResponse<FeatureToggle[]>>(ENDPOINTS.FEATURES, { app: 'web' }),
};
