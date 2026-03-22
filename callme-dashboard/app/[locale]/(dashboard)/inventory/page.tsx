'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useStockLevels } from '@/hooks/useInventory';
import { DataTable } from '@/components/common/data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ColumnDef } from '@tanstack/react-table';
import { InventoryItem } from '@/types';
import { formatNumber } from '@/lib/utils';
import { Package, ArrowRightLeft } from 'lucide-react';
import Link from 'next/link';

export default function InventoryPage() {
  const t = useTranslations('inventory');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const { data, isLoading } = useStockLevels({ page, per_page: 20, search });

  const columns: ColumnDef<InventoryItem>[] = [
    {
      accessorKey: 'product_name',
      header: t('product'),
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.product_name}</p>
          <p className="text-xs text-muted-foreground">SKU: {row.original.sku}</p>
        </div>
      ),
    },
    {
      accessorKey: 'stock_quantity',
      header: t('currentStock'),
      cell: ({ row }) => {
        const qty = row.original.stock_quantity;
        const threshold = row.original.low_stock_threshold || 10;
        return (
          <Badge variant={qty <= 0 ? 'destructive' : qty <= threshold ? 'warning' : 'default'}>
            {formatNumber(qty)}
          </Badge>
        );
      },
    },
    {
      accessorKey: 'low_stock_threshold',
      header: t('threshold'),
      cell: ({ row }) => formatNumber(row.original.low_stock_threshold || 10),
    },
    {
      accessorKey: 'status',
      header: t('status'),
      cell: ({ row }) => {
        const s = row.original.status;
        if (s === 'out_of_stock') return <Badge variant="destructive">{t('outOfStock')}</Badge>;
        if (s === 'low_stock') return <Badge variant="warning">{t('lowStock')}</Badge>;
        return <Badge variant="success">{t('inStock')}</Badge>;
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('title')}</h1>
          <p className="text-muted-foreground">{t('description')}</p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/inventory/movements">
            <ArrowRightLeft className="mr-2 h-4 w-4" /> {t('viewMovements')}
          </Link>
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        searchPlaceholder={t('searchInventory')}
        onSearchChange={setSearch}
        pageCount={data?.meta?.last_page || 1}
        currentPage={page}
        onPageChange={setPage}
      />
    </div>
  );
}
