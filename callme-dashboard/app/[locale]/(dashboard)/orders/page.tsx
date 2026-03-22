'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useOrders } from '@/hooks/useOrders';
import { DataTable } from '@/components/common/data-table';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/common/status-badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ColumnDef } from '@tanstack/react-table';
import { Order } from '@/types';
import { Eye, MoreHorizontal } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function OrdersPage() {
  const t = useTranslations('orders');
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const { data, isLoading } = useOrders({
    page,
    per_page: 20,
    search,
    status: statusFilter !== 'all' ? statusFilter : undefined,
  });

  const columns: ColumnDef<Order>[] = [
    {
      accessorKey: 'order_number',
      header: t('orderNumber'),
      cell: ({ row }) => (
        <button
          className="font-medium text-primary hover:underline"
          onClick={() => router.push(`/orders/${row.original.id}`)}
        >
          #{row.original.order_number}
        </button>
      ),
    },
    {
      accessorKey: 'customer',
      header: t('customer'),
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.customer?.name || 'Guest'}</p>
          <p className="text-xs text-muted-foreground">{row.original.customer?.email}</p>
        </div>
      ),
    },
    {
      accessorKey: 'total',
      header: t('total'),
      cell: ({ row }) => formatCurrency(row.original.total),
    },
    {
      accessorKey: 'items_count',
      header: t('items'),
      cell: ({ row }) => row.original.items?.length || 0,
    },
    {
      accessorKey: 'status',
      header: t('status'),
      cell: ({ row }) => <StatusBadge status={row.original.status} type="order" />,
    },
    {
      accessorKey: 'payment_status',
      header: t('payment'),
      cell: ({ row }) => <StatusBadge status={row.original.payment_status} type="payment" />,
    },
    {
      accessorKey: 'created_at',
      header: t('date'),
      cell: ({ row }) => formatDate(row.original.created_at),
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm"><MoreHorizontal className="h-4 w-4" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => router.push(`/orders/${row.original.id}`)}>
              <Eye className="mr-2 h-4 w-4" /> {t('viewDetails')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('title')}</h1>
          <p className="text-muted-foreground">{t('description')}</p>
        </div>
      </div>

      <div className="flex gap-4">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder={t('filterByStatus')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('allStatuses')}</SelectItem>
            <SelectItem value="pending">{t('pending')}</SelectItem>
            <SelectItem value="processing">{t('processing')}</SelectItem>
            <SelectItem value="shipped">{t('shipped')}</SelectItem>
            <SelectItem value="delivered">{t('delivered')}</SelectItem>
            <SelectItem value="cancelled">{t('cancelled')}</SelectItem>
            <SelectItem value="refunded">{t('refunded')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        searchPlaceholder={t('searchOrders')}
        onSearchChange={setSearch}
        pageCount={data?.meta?.last_page || 1}
        currentPage={page}
        onPageChange={setPage}
      />
    </div>
  );
}
