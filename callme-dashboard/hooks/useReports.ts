'use client';

import { useQuery } from '@tanstack/react-query';
import { dashboardApi, reportApi } from '@/lib/api';

export function useDashboardStats() {
  return useQuery({ queryKey: ['dashboard-stats'], queryFn: () => dashboardApi.stats(), staleTime: 60_000 });
}

export function useSalesChart(period: string) {
  return useQuery({ queryKey: ['dashboard-sales-chart', period], queryFn: () => dashboardApi.salesChart(period) });
}

export function useRevenueChart(period: string) {
  return useQuery({ queryKey: ['dashboard-revenue-chart', period], queryFn: () => dashboardApi.revenueChart(period) });
}

export function useTopProducts() {
  return useQuery({ queryKey: ['dashboard-top-products'], queryFn: () => dashboardApi.topProducts() });
}

export function useLowStock() {
  return useQuery({ queryKey: ['dashboard-low-stock'], queryFn: () => dashboardApi.lowStock() });
}

export function useSalesReport(from: string, to: string) {
  return useQuery({
    queryKey: ['report-sales', from, to],
    queryFn: () => reportApi.sales({ from, to }),
    enabled: !!from && !!to,
  });
}

export function useProductReport(from: string, to: string) {
  return useQuery({
    queryKey: ['report-products', from, to],
    queryFn: () => reportApi.products({ from, to }),
    enabled: !!from && !!to,
  });
}

export function useCustomerReport(from: string, to: string) {
  return useQuery({
    queryKey: ['report-customers', from, to],
    queryFn: () => reportApi.customers({ from, to }),
    enabled: !!from && !!to,
  });
}

// Generic report hook used by report pages
export function useReports(type: string, params?: Record<string, string>) {
  return useQuery({
    queryKey: ['report', type, params],
    queryFn: async () => {
      if (type === 'overview') {
        const [stats, sales, products] = await Promise.all([
          dashboardApi.stats(),
          dashboardApi.salesChart(params?.period || '12m'),
          dashboardApi.topProducts(),
        ]);
        return { stats, monthly_sales: sales, top_products: products, category_breakdown: [] };
      }
      const apiParams = { from: params?.start_date || '', to: params?.end_date || '', range: params?.range || '30d' };
      if (type === 'sales') return reportApi.sales(apiParams as { from: string; to: string });
      if (type === 'products') return reportApi.products(apiParams as { from: string; to: string });
      if (type === 'customers') return reportApi.customers(apiParams as { from: string; to: string });
      return null;
    },
  });
}
