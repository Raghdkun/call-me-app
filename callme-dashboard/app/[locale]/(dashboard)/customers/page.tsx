'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useCustomers } from '@/hooks/useCustomers';
import { DataTable } from '@/components/common/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ColumnDef } from '@tanstack/react-table';
import { Customer } from '@/types';
import { Eye, MoreHorizontal } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

export default function CustomersPage() {
  const t = useTranslations('customers');
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const { data, isLoading } = useCustomers({ page, per_page: 20, search });

  const columns: ColumnDef<Customer>[] = [
    {
      accessorKey: 'name',
      header: t('customer'),
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9">
            <AvatarImage src={row.original.avatar_url ?? undefined} />
            <AvatarFallback>{row.original.name.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium">{row.original.name}</p>
            <p className="text-xs text-muted-foreground">{row.original.email}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'phone',
      header: t('phone'),
      cell: ({ row }) => row.original.phone || '—',
    },
    {
      accessorKey: 'total_orders',
      header: t('orders'),
      cell: ({ row }) => <Badge variant="secondary">{row.original.total_orders || 0}</Badge>,
    },
    {
      accessorKey: 'total_spent',
      header: t('totalSpent'),
      cell: ({ row }) => formatCurrency(row.original.total_spent || 0),
    },
    {
      accessorKey: 'total_orders',
      header: t('status'),
      cell: ({ row }) => (
        <Badge variant={row.original.total_orders > 0 ? 'success' : 'secondary'}>
          {row.original.total_orders > 0 ? t('active') : t('blocked')}
        </Badge>
      ),
    },
    {
      accessorKey: 'created_at',
      header: t('joinedAt'),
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
            <DropdownMenuItem onClick={() => router.push(`/customers/${row.original.id}`)}>
              <Eye className="mr-2 h-4 w-4" /> {t('viewDetails')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t('title')}</h1>
        <p className="text-muted-foreground">{t('description')}</p>
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        searchPlaceholder={t('searchCustomers')}
        onSearchChange={setSearch}
        pageCount={data?.meta?.last_page || 1}
        currentPage={page}
        onPageChange={setPage}
      />
    </div>
  );
}
