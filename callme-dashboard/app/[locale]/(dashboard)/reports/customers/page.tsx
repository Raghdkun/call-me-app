'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useReports } from '@/hooks/useReports';
import { PageSkeleton } from '@/components/common/loading-skeletons';
import { DataTable } from '@/components/common/data-table';
import { ArrowLeft, Download, Users, UserPlus, DollarSign, ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { type ColumnDef } from '@tanstack/react-table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar,
} from 'recharts';

interface CustomerReport {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  orders_count: number;
  total_spent: number;
  avg_order_value: number;
  last_order_at: string;
}

const columns: ColumnDef<CustomerReport>[] = [
  { accessorKey: 'name', header: 'Customer', cell: ({ row }) => (
    <div className="flex items-center gap-2">
      <Avatar className="h-8 w-8">
        <AvatarImage src={row.original.avatar} />
        <AvatarFallback>{row.original.name.substring(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>
      <div>
        <Link href={`/customers/${row.original.id}`} className="font-medium hover:underline">{row.getValue('name')}</Link>
        <p className="text-xs text-muted-foreground">{row.original.email}</p>
      </div>
    </div>
  )},
  { accessorKey: 'orders_count', header: 'Orders' },
  { accessorKey: 'total_spent', header: 'Total Spent', cell: ({ row }) => `$${Number(row.getValue('total_spent')).toLocaleString()}` },
  { accessorKey: 'avg_order_value', header: 'Avg Order', cell: ({ row }) => `$${Number(row.getValue('avg_order_value')).toFixed(2)}` },
  { accessorKey: 'last_order_at', header: 'Last Order', cell: ({ row }) => {
    const date = row.getValue('last_order_at') as string;
    return date ? new Date(date).toLocaleDateString() : '-';
  }},
];

export default function CustomerReportPage() {
  const t = useTranslations('reports');
  const [dateRange, setDateRange] = useState('30d');

  const { data: report, isLoading } = useReports('customers', { range: dateRange });

  if (isLoading) return <PageSkeleton />;

  const stats = report?.stats ?? { total_customers: 0, new_customers: 0, returning_rate: 0, avg_lifetime_value: 0 };
  const customers: CustomerReport[] = report?.top_customers ?? [];
  const growthData = report?.growth ?? [];
  const segmentData = report?.segments ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/reports"><ArrowLeft className="mr-2 h-4 w-4" />{t('back')}</Link>
          </Button>
          <h1 className="text-3xl font-bold tracking-tight">{t('customerReport')}</h1>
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
          { label: t('totalCustomers'), value: String(stats.total_customers), icon: Users },
          { label: t('newCustomers'), value: String(stats.new_customers), icon: UserPlus },
          { label: t('returningRate'), value: `${Number(stats.returning_rate).toFixed(1)}%`, icon: ShoppingCart },
          { label: t('avgLifetimeValue'), value: `$${Number(stats.avg_lifetime_value).toFixed(2)}`, icon: DollarSign },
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

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>{t('customerGrowth')}</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={growthData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip />
                  <Area type="monotone" dataKey="new_customers" name="New" stroke="hsl(var(--chart-1))" fill="hsl(var(--chart-1))" fillOpacity={0.2} />
                  <Area type="monotone" dataKey="total_customers" name="Total" stroke="hsl(var(--chart-2))" fill="hsl(var(--chart-2))" fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>{t('customerSegments')}</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={segmentData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="segment" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(var(--chart-3))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>{t('topCustomers')}</CardTitle></CardHeader>
        <CardContent>
          <DataTable columns={columns} data={customers} searchKey="name" searchPlaceholder="Search customers..." />
        </CardContent>
      </Card>
    </div>
  );
}
