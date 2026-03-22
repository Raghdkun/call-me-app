'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useStockMovements } from '@/hooks/useInventory';
import { DataTable } from '@/components/common/data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ColumnDef } from '@tanstack/react-table';
import { StockMovement } from '@/types';
import { formatNumber, formatDateTime } from '@/lib/utils';
import { ArrowLeft, ArrowUp, ArrowDown } from 'lucide-react';
import Link from 'next/link';

export default function StockMovementsPage() {
  const t = useTranslations('inventory');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useStockMovements({ page, per_page: 20 });

  const columns: ColumnDef<StockMovement>[] = [
    {
      accessorKey: 'product_name',
      header: t('product'),
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.product_name}</p>
          {row.original.variant_name && <p className="text-xs text-muted-foreground">{row.original.variant_name}</p>}
        </div>
      ),
    },
    {
      accessorKey: 'type',
      header: t('type'),
      cell: ({ row }) => {
        const type = row.original.type;
        const isInbound = type === 'in';
        return (
          <div className="flex items-center gap-2">
            {isInbound ? (
              <ArrowUp className="h-4 w-4 text-green-600" />
            ) : (
              <ArrowDown className="h-4 w-4 text-red-600" />
            )}
            <Badge variant={isInbound ? 'success' : 'destructive'}>
              {type.replace('_', ' ')}
            </Badge>
          </div>
        );
      },
    },
    {
      accessorKey: 'quantity',
      header: t('quantity'),
      cell: ({ row }) => {
        const qty = row.original.quantity;
        return (
          <span className={qty > 0 ? 'text-green-600' : 'text-red-600'}>
            {qty > 0 ? '+' : ''}{formatNumber(qty)}
          </span>
        );
      },
    },
    {
      accessorKey: 'reason',
      header: t('reference'),
      cell: ({ row }) => row.original.reason || '—',
    },
    {
      accessorKey: 'created_at',
      header: t('date'),
      cell: ({ row }) => formatDateTime(row.original.created_at),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/inventory"><ArrowLeft className="mr-2 h-4 w-4" /> {t('back')}</Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('movements')}</h1>
          <p className="text-muted-foreground">{t('movementsDescription')}</p>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        pageCount={data?.meta?.last_page || 1}
        currentPage={page}
        onPageChange={setPage}
      />
    </div>
  );
}
