'use client';

import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useReports } from '@/hooks/useReports';
import { PageSkeleton } from '@/components/common/loading-skeletons';
import { DollarSign, ShoppingCart, Users, Package, TrendingUp, TrendingDown, BarChart3, PieChart } from 'lucide-react';
import Link from 'next/link';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart as RPieChart, Pie, Cell,
} from 'recharts';

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export default function ReportsPage() {
  const t = useTranslations('reports');
  const { data: overview, isLoading } = useReports('overview');

  if (isLoading) return <PageSkeleton />;

  const stats = overview?.stats ?? {
    total_revenue: 0, total_orders: 0, total_customers: 0, total_products: 0,
    revenue_change: 0, orders_change: 0, customers_change: 0,
  };
  const monthlySales = overview?.monthly_sales ?? [];
  const categoryBreakdown = overview?.category_breakdown ?? [];
  const topProducts = overview?.top_products ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">{t('title')}</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: t('totalRevenue'), value: `$${Number(stats.total_revenue).toLocaleString()}`, change: stats.revenue_change, icon: DollarSign },
          { label: t('totalOrders'), value: String(stats.total_orders), change: stats.orders_change, icon: ShoppingCart },
          { label: t('totalCustomers'), value: String(stats.total_customers), change: stats.customers_change, icon: Users },
          { label: t('totalProducts'), value: String(stats.total_products), change: 0, icon: Package },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              {stat.change !== 0 && (
                <p className="flex items-center text-xs text-muted-foreground">
                  {stat.change > 0 ? <TrendingUp className="mr-1 h-3 w-3 text-green-500" /> : <TrendingDown className="mr-1 h-3 w-3 text-red-500" />}
                  {stat.change > 0 ? '+' : ''}{stat.change}% from last period
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t('monthlySales')}</CardTitle>
            <Button variant="outline" size="sm" asChild>
              <Link href="/reports/sales"><BarChart3 className="mr-2 h-4 w-4" />{t('viewDetails')}</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlySales}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip />
                  <Area type="monotone" dataKey="revenue" stroke="hsl(var(--chart-1))" fill="hsl(var(--chart-1))" fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t('categoryBreakdown')}</CardTitle>
            <Button variant="outline" size="sm" asChild>
              <Link href="/reports/products"><PieChart className="mr-2 h-4 w-4" />{t('viewDetails')}</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RPieChart>
                  <Pie data={categoryBreakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                    {categoryBreakdown.map((_: unknown, i: number) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </RPieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>{t('topProducts')}</CardTitle></CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProducts.slice(0, 10)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis type="number" className="text-xs" />
                <YAxis dataKey="name" type="category" width={150} className="text-xs" />
                <Tooltip />
                <Bar dataKey="revenue" fill="hsl(var(--chart-2))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Button variant="outline" className="h-20" asChild>
          <Link href="/reports/sales" className="flex flex-col items-center gap-2">
            <BarChart3 className="h-6 w-6" />{t('salesReport')}
          </Link>
        </Button>
        <Button variant="outline" className="h-20" asChild>
          <Link href="/reports/products" className="flex flex-col items-center gap-2">
            <Package className="h-6 w-6" />{t('productReport')}
          </Link>
        </Button>
        <Button variant="outline" className="h-20" asChild>
          <Link href="/reports/customers" className="flex flex-col items-center gap-2">
            <Users className="h-6 w-6" />{t('customerReport')}
          </Link>
        </Button>
      </div>
    </div>
  );
}
