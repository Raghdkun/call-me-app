import apiClient, { ENDPOINTS } from './client';
import type {
  ApiResponse, PaginatedResponse, ApiListParams,
  GeneralSettings, PaymentSettings, ShippingZone, TaxRule,
  FeatureToggle, Currency, ExchangeRate, ConversionLog, Notification,
  ThemeConfig, AppMetadata, TranslationEntry, Coupon,
  DashboardStats, SalesChartData, RevenueChartData, TopProduct, LowStockItem,
} from '@/types';

// Settings
export const settingsApi = {
  getGeneral: () =>
    apiClient.get<ApiResponse<GeneralSettings>>(ENDPOINTS.SETTINGS_GENERAL).then((r) => r.data),
  updateGeneral: (data: Record<string, unknown>) =>
    apiClient.put<ApiResponse<GeneralSettings>>(ENDPOINTS.SETTINGS_GENERAL, data).then((r) => r.data),

  getPayment: () =>
    apiClient.get<ApiResponse<PaymentSettings>>(ENDPOINTS.SETTINGS_PAYMENT).then((r) => r.data),
  updatePayment: (data: Record<string, unknown>) =>
    apiClient.put<ApiResponse<PaymentSettings>>(ENDPOINTS.SETTINGS_PAYMENT, data).then((r) => r.data),

  getNotifications: () =>
    apiClient.get<ApiResponse<Record<string, boolean>>>(ENDPOINTS.SETTINGS_NOTIFICATIONS).then((r) => r.data),
  updateNotifications: (data: Record<string, boolean>) =>
    apiClient.put(ENDPOINTS.SETTINGS_NOTIFICATIONS, data).then((r) => r.data),
};

// Shipping
export const shippingApi = {
  listZones: () =>
    apiClient.get<ApiResponse<ShippingZone[]>>(ENDPOINTS.SETTINGS_SHIPPING).then((r) => r.data),
  createZone: (data: Record<string, unknown>) =>
    apiClient.post<ApiResponse<ShippingZone>>(ENDPOINTS.SETTINGS_SHIPPING, data).then((r) => r.data),
  updateZone: (id: number, data: Record<string, unknown>) =>
    apiClient.put<ApiResponse<ShippingZone>>(`${ENDPOINTS.SETTINGS_SHIPPING}/${id}`, data).then((r) => r.data),
  deleteZone: (id: number) =>
    apiClient.delete(`${ENDPOINTS.SETTINGS_SHIPPING}/${id}`).then((r) => r.data),
};

// Tax
export const taxApi = {
  list: () =>
    apiClient.get<ApiResponse<TaxRule[]>>(ENDPOINTS.SETTINGS_TAX).then((r) => r.data),
  create: (data: Record<string, unknown>) =>
    apiClient.post<ApiResponse<TaxRule>>(ENDPOINTS.SETTINGS_TAX, data).then((r) => r.data),
  update: (id: number, data: Record<string, unknown>) =>
    apiClient.put<ApiResponse<TaxRule>>(`${ENDPOINTS.SETTINGS_TAX}/${id}`, data).then((r) => r.data),
  delete: (id: number) =>
    apiClient.delete(`${ENDPOINTS.SETTINGS_TAX}/${id}`).then((r) => r.data),
};

// Features
export const featureApi = {
  list: () =>
    apiClient.get<ApiResponse<FeatureToggle[]>>(ENDPOINTS.FEATURES).then((r) => r.data),
  toggle: (id: number, enabled: boolean) =>
    apiClient.patch(`${ENDPOINTS.FEATURES}/${id}`, { is_enabled: enabled }).then((r) => r.data),
};

// Currencies
export const currencyApi = {
  list: () =>
    apiClient.get<ApiResponse<Currency[]>>(ENDPOINTS.CURRENCIES).then((r) => r.data),
  create: (data: Record<string, unknown>) =>
    apiClient.post<ApiResponse<Currency>>(ENDPOINTS.CURRENCIES, data).then((r) => r.data),
  update: (id: number, data: Record<string, unknown>) =>
    apiClient.put<ApiResponse<Currency>>(`${ENDPOINTS.CURRENCIES}/${id}`, data).then((r) => r.data),
  delete: (id: number) =>
    apiClient.delete(`${ENDPOINTS.CURRENCIES}/${id}`).then((r) => r.data),
};

export const exchangeRateApi = {
  list: () =>
    apiClient.get<ApiResponse<ExchangeRate[]>>(ENDPOINTS.CURRENCIES_RATES).then((r) => r.data),
  create: (data: Record<string, unknown>) =>
    apiClient.post<ApiResponse<ExchangeRate>>(ENDPOINTS.CURRENCIES_RATES, data).then((r) => r.data),
  update: (id: number, data: Record<string, unknown>) =>
    apiClient.put<ApiResponse<ExchangeRate>>(`${ENDPOINTS.CURRENCIES_RATES}/${id}`, data).then((r) => r.data),
  delete: (id: number) =>
    apiClient.delete(`${ENDPOINTS.CURRENCIES_RATES}/${id}`).then((r) => r.data),
  history: (params: { pair: string; period: string }) =>
    apiClient.get(ENDPOINTS.CURRENCIES_RATES_HISTORY, { params }).then((r) => r.data),
  sync: () =>
    apiClient.post(ENDPOINTS.CURRENCIES_RATES_SYNC).then((r) => r.data),
  convert: (params: { from: string; to: string; amount: number; source?: string }) =>
    apiClient.get(ENDPOINTS.CURRENCIES_CONVERT, { params }).then((r) => r.data),
  conversions: (params?: ApiListParams) =>
    apiClient.get<PaginatedResponse<ConversionLog>>(ENDPOINTS.CURRENCIES_CONVERSIONS, { params }).then((r) => r.data),
};

// Theme
export const themeApi = {
  get: (app?: string) =>
    apiClient.get<ApiResponse<ThemeConfig>>(ENDPOINTS.THEME, { params: { app } }).then((r) => r.data),
  update: (data: Record<string, unknown>) =>
    apiClient.put<ApiResponse<ThemeConfig>>(ENDPOINTS.THEME, data).then((r) => r.data),
};

export const metadataApi = {
  get: (app: string) =>
    apiClient.get<ApiResponse<AppMetadata>>(`${ENDPOINTS.METADATA}/${app}`).then((r) => r.data),
  update: (app: string, data: Record<string, unknown>) =>
    apiClient.put<ApiResponse<AppMetadata>>(`${ENDPOINTS.METADATA}/${app}`, data).then((r) => r.data),
};

// Notifications
export const notificationApi = {
  list: (params?: ApiListParams) =>
    apiClient.get<PaginatedResponse<Notification>>(ENDPOINTS.NOTIFICATIONS, { params }).then((r) => r.data),
  markAsRead: (id: number) =>
    apiClient.patch(`${ENDPOINTS.NOTIFICATIONS}/${id}/read`).then((r) => r.data),
  markAllAsRead: () =>
    apiClient.post(`${ENDPOINTS.NOTIFICATIONS}/read-all`).then((r) => r.data),
  delete: (id: number) =>
    apiClient.delete(`${ENDPOINTS.NOTIFICATIONS}/${id}`).then((r) => r.data),
};

// Coupons
export const couponApi = {
  list: (params?: ApiListParams) =>
    apiClient.get<PaginatedResponse<Coupon>>(ENDPOINTS.COUPONS, { params }).then((r) => r.data),
  getById: (id: number) =>
    apiClient.get<ApiResponse<Coupon>>(`${ENDPOINTS.COUPONS}/${id}`).then((r) => r.data),
  create: (data: Record<string, unknown>) =>
    apiClient.post<ApiResponse<Coupon>>(ENDPOINTS.COUPONS, data).then((r) => r.data),
  update: (id: number, data: Record<string, unknown>) =>
    apiClient.put<ApiResponse<Coupon>>(`${ENDPOINTS.COUPONS}/${id}`, data).then((r) => r.data),
  delete: (id: number) =>
    apiClient.delete(`${ENDPOINTS.COUPONS}/${id}`).then((r) => r.data),
};

// Reports
export const reportApi = {
  sales: (params: { from: string; to: string }) =>
    apiClient.get(ENDPOINTS.REPORTS_SALES, { params }).then((r) => r.data),
  products: (params: { from: string; to: string }) =>
    apiClient.get(ENDPOINTS.REPORTS_PRODUCTS, { params }).then((r) => r.data),
  customers: (params: { from: string; to: string }) =>
    apiClient.get(ENDPOINTS.REPORTS_CUSTOMERS, { params }).then((r) => r.data),
};

// Translations
export const translationApi = {
  get: (type: string, id: number) =>
    apiClient.get<ApiResponse<TranslationEntry[]>>(`${ENDPOINTS.TRANSLATIONS}/${type}/${id}`).then((r) => r.data),
  update: (type: string, id: number, data: Record<string, unknown>) =>
    apiClient.put(`${ENDPOINTS.TRANSLATIONS}/${type}/${id}`, data).then((r) => r.data),
  exportCsv: (type: string) =>
    apiClient.get(`${ENDPOINTS.TRANSLATIONS}/export`, { params: { type }, responseType: 'blob' }).then((r) => r.data),
  importCsv: (data: FormData) =>
    apiClient.post(`${ENDPOINTS.TRANSLATIONS}/import`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data),
};

// Dashboard stats
export const dashboardApi = {
  stats: () =>
    apiClient.get<DashboardStats>(ENDPOINTS.DASHBOARD_STATS).then((r) => r.data),
  salesChart: (period: string) =>
    apiClient.get<SalesChartData[]>(ENDPOINTS.DASHBOARD_SALES_CHART, { params: { period } }).then((r) => r.data),
  revenueChart: (period: string) =>
    apiClient.get<RevenueChartData[]>(ENDPOINTS.DASHBOARD_REVENUE_CHART, { params: { period } }).then((r) => r.data),
  topProducts: () =>
    apiClient.get<TopProduct[]>(ENDPOINTS.DASHBOARD_TOP_PRODUCTS).then((r) => r.data),
  lowStock: () =>
    apiClient.get<LowStockItem[]>(ENDPOINTS.DASHBOARD_LOW_STOCK).then((r) => r.data),
};
