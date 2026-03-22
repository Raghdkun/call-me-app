'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  settingsApi, shippingApi, taxApi, featureApi,
  currencyApi, exchangeRateApi, themeApi, metadataApi,
  couponApi, notificationApi, translationApi, apiClient,
} from '@/lib/api';
import type { ApiListParams } from '@/types';
import { toast } from 'sonner';

// General settings
export function useGeneralSettings() {
  return useQuery({ queryKey: ['settings-general'], queryFn: () => settingsApi.getGeneral() });
}
export function useUpdateGeneralSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => settingsApi.updateGeneral(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['settings-general'] }); toast.success('Settings saved'); },
  });
}

// Payment
export function usePaymentSettings() {
  return useQuery({ queryKey: ['settings-payment'], queryFn: () => settingsApi.getPayment() });
}
export function useUpdatePaymentSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => settingsApi.updatePayment(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['settings-payment'] }); toast.success('Payment settings saved'); },
  });
}

// Shipping
export function useShippingZones() {
  return useQuery({ queryKey: ['shipping-zones'], queryFn: () => shippingApi.listZones() });
}
export function useCreateShippingZone() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => shippingApi.createZone(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['shipping-zones'] }); toast.success('Zone created'); },
  });
}
export function useUpdateShippingZone() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Record<string, unknown> }) => shippingApi.updateZone(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['shipping-zones'] }); toast.success('Zone updated'); },
  });
}
export function useDeleteShippingZone() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => shippingApi.deleteZone(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['shipping-zones'] }); toast.success('Zone deleted'); },
  });
}

// Tax
export function useTaxRules() {
  return useQuery({ queryKey: ['tax-rules'], queryFn: () => taxApi.list() });
}
export function useCreateTaxRule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => taxApi.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tax-rules'] }); toast.success('Tax rule created'); },
  });
}
export function useUpdateTaxRule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Record<string, unknown> }) => taxApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tax-rules'] }); toast.success('Tax rule updated'); },
  });
}
export function useDeleteTaxRule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => taxApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tax-rules'] }); toast.success('Tax rule deleted'); },
  });
}

// Features
export function useFeatures() {
  return useQuery({ queryKey: ['features'], queryFn: () => featureApi.list() });
}
export function useToggleFeature() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, enabled }: { id: number; enabled: boolean }) => featureApi.toggle(id, enabled),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['features'] }); },
  });
}

// Currencies
export function useCurrencies() {
  return useQuery({ queryKey: ['currencies'], queryFn: () => currencyApi.list() });
}
export function useCreateCurrency() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => currencyApi.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['currencies'] }); toast.success('Currency created'); },
  });
}
export function useUpdateCurrency() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Record<string, unknown> }) => currencyApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['currencies'] }); toast.success('Currency updated'); },
  });
}

// Exchange rates
export function useExchangeRates() {
  return useQuery({ queryKey: ['exchange-rates'], queryFn: () => exchangeRateApi.list() });
}
export function useCreateExchangeRate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => exchangeRateApi.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['exchange-rates'] }); toast.success('Rate created'); },
  });
}
export function useUpdateExchangeRate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Record<string, unknown> }) => exchangeRateApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['exchange-rates'] }); toast.success('Rate updated'); },
  });
}

// Theme
export function useThemeConfig(app?: string) {
  return useQuery({ queryKey: ['theme-config', app], queryFn: () => themeApi.get(app) });
}
export function useUpdateTheme() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => themeApi.update(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['theme-config'] }); toast.success('Theme saved'); },
  });
}

// Metadata
export function useAppMetadata(app: string) {
  return useQuery({ queryKey: ['app-metadata', app], queryFn: () => metadataApi.get(app), enabled: !!app });
}
export function useUpdateAppMetadata() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ app, data }: { app: string; data: Record<string, unknown> }) => metadataApi.update(app, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['app-metadata'] }); toast.success('Metadata saved'); },
  });
}

// Coupons
export function useCoupons(params?: ApiListParams) {
  return useQuery({ queryKey: ['admin-coupons', params], queryFn: () => couponApi.list(params) });
}
export function useCreateCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => couponApi.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-coupons'] }); toast.success('Coupon created'); },
  });
}
export function useUpdateCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Record<string, unknown> }) => couponApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-coupons'] }); toast.success('Coupon updated'); },
  });
}
export function useDeleteCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => couponApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-coupons'] }); toast.success('Coupon deleted'); },
  });
}

// Notifications
export function useAdminNotifications(params?: ApiListParams) {
  return useQuery({ queryKey: ['admin-notifications', params], queryFn: () => notificationApi.list(params) });
}
export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => notificationApi.markAsRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-notifications'] }),
  });
}
export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => notificationApi.markAllAsRead(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-notifications'] }),
  });
}

// Translations
export function useTranslations(type: string, id: number) {
  return useQuery({
    queryKey: ['translations', type, id],
    queryFn: () => translationApi.get(type, id),
    enabled: !!type && id > 0,
  });
}
export function useUpdateTranslations() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ type, id, data }: { type: string; id: number; data: Record<string, unknown> }) =>
      translationApi.update(type, id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['translations'] }); toast.success('Translations saved'); },
  });
}

// Generic settings hook for settings pages
const SETTINGS_API_MAP: Record<string, string> = {
  general: '/admin/settings/general',
  payment: '/admin/settings/payment',
  shipping: '/admin/settings/shipping',
  tax: '/admin/settings/tax',
  features: '/admin/settings/features',
  currencies: '/admin/settings/currencies',
  localization: '/admin/settings/localization',
  notifications: '/admin/settings/notifications',
  email: '/admin/settings/email',
  theme: '/admin/settings/theme',
  metadata: '/admin/settings/metadata',
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function useSettings(section: string): ReturnType<typeof useQuery<any>> {
  return useQuery({
    queryKey: ['settings', section],
    queryFn: () => apiClient.get(SETTINGS_API_MAP[section] || `/admin/settings/${section}`).then((r: { data: unknown }) => r.data),
  });
}

export function useUpdateSettings(section: string) {
  const qc = useQueryClient();
  return useMutation({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mutationFn: (data: any) =>
      apiClient.put(SETTINGS_API_MAP[section] || `/admin/settings/${section}`, data).then((r: { data: unknown }) => r.data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['settings', section] }); },
  });
}
