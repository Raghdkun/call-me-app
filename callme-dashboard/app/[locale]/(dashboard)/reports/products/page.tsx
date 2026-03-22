'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useReports } from '@/hooks/useReports';
import { PageSkeleton } from '@/components/common/loading-skeletons';
import { DataTable } from '@/components/common/data-table';
import { ArrowLeft, Download, Package, Eye, Star, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { type ColumnDef } from '@tanstack/react-table';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

interface ProductReport {
  id: number;
  name: string;
  sku: string;
  units_sold: number;
  revenue: number;
  views: number;
  conversion_rate: number;
  avg_rating: number;
}

const columns: ColumnDef<ProductReport>[] = [
  { accessorKey: 'name', header: 'Product', cell: ({ row }) => (
    <Link href={`/products/${row.original.id}`} className="font-medium hover:underline">{row.getValue('name')}</Link>
  )},
  { accessorKey: 'sku', header: 'SKU', cell: ({ row }) => <code className="text-xs">{row.getValue('sku')}</code> },
  { accessorKey: 'units_sold', header: 'Units Sold', cell: ({ row }) => <span className="font-medium">{row.getValue('units_sold')}</span> },
  { accessorKey: 'revenue', header: 'Revenue', cell: ({ row }) => `$${Number(row.getValue('revenue')).toLocaleString()}` },
  { accessorKey: 'views', header: 'Views', cell: ({ row }) => (
    <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{row.getValue('views')}</span>
  )},
  { accessorKey: 'conversion_rate', header: 'Conversion', cell: ({ row }) => `${Number(row.getValue('conversion_rate')).toFixed(1)}%` },
  { accessorKey: 'avg_rating', header: 'Rating', cell: ({ row }) => (
    <span className="flex items-center gap-1"><Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />{Number(row.getValue('avg_rating')).toFixed(1)}</span>
  )},
];

export default function ProductReportPage() {
  const t = useTranslations('reports');
  const [dateRange, setDateRange] = useState('30d');

  const { data: report, isLoading } = useReports('products', { range: dateRange });

  if (isLoading) return <PageSkeleton />;

  const stats = report?.stats ?? { total_products: 0, total_units: 0, total_revenue: 0, avg_conversion: 0 };
  const products: ProductReport[] = report?.products ?? [];
  const categoryPerformance = report?.category_performance ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/reports"><ArrowLeft className="mr-2 h-4 w-4" />{t('back')}</Link>
          </Button>
          <h1 className="text-3xl font-bold tracking-tight">{t('productReport')}</h1>
        </div>
        <div className="flex items-center gap-3">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="365d">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm"><Download className="mr-2 h-4 w-4" /> Export</Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: t('activeProducts'), value: String(stats.total_products), icon: Package },
          { label: t('unitsSold'), value: String(stats.total_units), icon: TrendingUp },
          { label: t('productRevenue'), value: `$${Number(stats.total_revenue).toLocaleString()}`, icon: TrendingUp },
          { label: t('avgConversion'), value: `${Number(stats.avg_conversion).toFixed(1)}%`, icon: Eye },
        ].map((s) => (
          <Card key={s.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">{s.label}</CardTitle>
              <s.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent><div className="text-2xl font-bold">{s.value}</div></CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle>{t('categoryPerformance')}</CardTitle></CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryPerformance}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="category" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip />
                <Legend />
                <Bar dataKey="revenue" name="Revenue" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="units" name="Units Sold" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>{t('productPerformance')}</CardTitle></CardHeader>
        <CardContent>
          <DataTable columns={columns} data={products} searchKey="name" searchPlaceholder="Search products..." />
        </CardContent>
      </Card>
    </div>
  );
}
