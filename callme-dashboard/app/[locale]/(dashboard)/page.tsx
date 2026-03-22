'use client';

import { useTranslations } from 'next-intl';
import { useDashboardStats, useSalesChart, useTopProducts, useLowStock } from '@/hooks/useReports';
import { useOrders } from '@/hooks/useOrders';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { StatsSkeleton } from '@/components/common/loading-skeletons';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/common/status-badge';
import { formatCurrency, formatNumber, formatDate } from '@/lib/utils';
import {
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  BarChart,
  Bar,
} from 'recharts';
import Link from 'next/link';

function StatsCards() {
  const t = useTranslations('dashboard');
  const { data: stats, isLoading } = useDashboardStats();

  if (isLoading) return <StatsSkeleton />;
  if (!stats) return null;

  const cards = [
    {
      title: t('totalSales'),
      value: formatCurrency(stats.total_revenue),
      change: stats.total_revenue_change,
      icon: DollarSign,
      color: 'text-green-600',
      bg: 'bg-green-100 dark:bg-green-900/30',
    },
    {
      title: t('totalOrders'),
      value: formatNumber(stats.total_orders),
      change: stats.total_orders_change,
      icon: ShoppingCart,
      color: 'text-blue-600',
      bg: 'bg-blue-100 dark:bg-blue-900/30',
    },
    {
      title: t('totalCustomers'),
      value: formatNumber(stats.total_customers),
      change: stats.total_customers_change,
      icon: Users,
      color: 'text-purple-600',
      bg: 'bg-purple-100 dark:bg-purple-900/30',
    },
    {
      title: t('totalProducts'),
      value: formatNumber(stats.total_products),
      change: stats.total_products_change,
      icon: Package,
      color: 'text-orange-600',
      bg: 'bg-orange-100 dark:bg-orange-900/30',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                <p className="text-2xl font-bold">{card.value}</p>
              </div>
              <div className={`rounded-lg p-2.5 ${card.bg}`}>
                <card.icon className={`h-5 w-5 ${card.color}`} />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1 text-sm">
              {card.change >= 0 ? (
                <TrendingUp className="h-4 w-4 text-green-600" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-600" />
              )}
              <span className={card.change >= 0 ? 'text-green-600' : 'text-red-600'}>
                {card.change >= 0 ? '+' : ''}
                {card.change.toFixed(1)}%
              </span>
              <span className="text-muted-foreground">{t('vsLastMonth')}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function SalesChart() {
  const t = useTranslations('dashboard');
  const { data: chartData } = useSalesChart('monthly');

  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle>{t('salesChart')}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <AreaChart data={chartData || []}>
            <defs>
              <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="date" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
            <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
            <RechartsTooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--popover))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                color: 'hsl(var(--popover-foreground))',
              }}
            />
            <Area
              type="monotone"
              dataKey="total"
              stroke="hsl(var(--primary))"
              fillOpacity={1}
              fill="url(#colorSales)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

function RecentOrders() {
  const t = useTranslations('dashboard');
  const { data: ordersData } = useOrders({ page: 1, per_page: 5 });

  return (
    <Card className="col-span-4 lg:col-span-3">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>{t('recentOrders')}</CardTitle>
          <CardDescription>Latest incoming orders</CardDescription>
        </div>
        <Link href="/orders" className="text-sm text-primary hover:underline">
          View all
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {ordersData?.data?.slice(0, 5).map((order) => (
            <div key={order.id} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div>
                  <p className="text-sm font-medium">#{order.order_number}</p>
                  <p className="text-xs text-muted-foreground">{order.customer?.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={order.status} type="order" />
                <p className="text-sm font-medium">{formatCurrency(order.total)}</p>
              </div>
            </div>
          )) || <p className="text-sm text-muted-foreground">No recent orders</p>}
        </div>
      </CardContent>
    </Card>
  );
}

function TopProductsList() {
  const t = useTranslations('dashboard');
  const { data: products } = useTopProducts();

  return (
    <Card className="col-span-4 lg:col-span-2">
      <CardHeader>
        <CardTitle>{t('topProducts')}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {products?.map((product, index) => (
            <div key={product.id} className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-sm font-medium">{index + 1}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{product.name}</p>
                <p className="text-xs text-muted-foreground">{product.units_sold} sold</p>
              </div>
              <p className="text-sm font-medium">{formatCurrency(product.revenue)}</p>
            </div>
          )) || <p className="text-sm text-muted-foreground">No data available</p>}
        </div>
      </CardContent>
    </Card>
  );
}

function LowStockAlerts() {
  const t = useTranslations('dashboard');
  const { data: items } = useLowStock();

  return (
    <Card className="col-span-4 lg:col-span-2">
      <CardHeader className="flex flex-row items-center gap-2">
        <AlertTriangle className="h-5 w-5 text-yellow-600" />
        <CardTitle>{t('lowStock')}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {items?.map((item) => (
            <div key={item.id} className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{item.product_name}</p>
                <p className="text-xs text-muted-foreground">SKU: {item.sku}</p>
              </div>
              <Badge variant={item.current_stock <= 0 ? 'destructive' : 'warning'}>
                {item.current_stock} left
              </Badge>
            </div>
          )) || <p className="text-sm text-muted-foreground">No low stock alerts</p>}
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const t = useTranslations('dashboard');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t('title')}</h1>
        <p className="text-muted-foreground">{t('welcome')}</p>
      </div>

      <StatsCards />

      <div className="grid gap-4 grid-cols-4">
        <SalesChart />
      </div>

      <div className="grid gap-4 grid-cols-4">
        <RecentOrders />
        <TopProductsList />
        <LowStockAlerts />
      </div>
    </div>
  );
}
