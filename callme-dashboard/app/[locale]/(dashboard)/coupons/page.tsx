'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { DataTable } from '@/components/common/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ColumnDef } from '@tanstack/react-table';
import { Coupon } from '@/types';
import { Plus, MoreHorizontal, Pencil, Trash2, Copy } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { couponApi } from '@/lib/api';
import Link from 'next/link';
import { toast } from 'sonner';

export default function CouponsPage() {
  const t = useTranslations('coupons');
  const router = useRouter();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['coupons', { page, search }],
    queryFn: () => couponApi.list({ page, per_page: 20, search }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => couponApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      toast.success(t('deleteSuccess'));
      setDeleteId(null);
    },
    onError: () => toast.error(t('deleteError')),
  });

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success(t('codeCopied'));
  };

  const columns: ColumnDef<Coupon>[] = [
    {
      accessorKey: 'code',
      header: t('code'),
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <code className="rounded bg-muted px-2 py-1 text-sm font-mono">{row.original.code}</code>
          <Button variant="ghost" size="sm" onClick={() => copyCode(row.original.code)}>
            <Copy className="h-3 w-3" />
          </Button>
        </div>
      ),
    },
    {
      accessorKey: 'type',
      header: t('type'),
      cell: ({ row }) => (
        <Badge variant="outline">
          {row.original.type === 'percentage' ? `${row.original.value}%` : formatCurrency(row.original.value)}
        </Badge>
      ),
    },
    {
      accessorKey: 'usage',
      header: t('usage'),
      cell: ({ row }) => (
        <span className="text-sm">
          {row.original.used_count || 0}
          {row.original.max_uses ? ` / ${row.original.max_uses}` : ''}
        </span>
      ),
    },
    {
      accessorKey: 'min_order_amount',
      header: t('minOrder'),
      cell: ({ row }) => row.original.min_order_amount ? formatCurrency(row.original.min_order_amount) : '—',
    },
    {
      accessorKey: 'expires_at',
      header: t('expires'),
      cell: ({ row }) => {
        if (!row.original.expires_at) return <Badge variant="secondary">{t('noExpiry')}</Badge>;
        const isExpired = new Date(row.original.expires_at) < new Date();
        return (
          <Badge variant={isExpired ? 'destructive' : 'default'}>
            {formatDate(row.original.expires_at)}
          </Badge>
        );
      },
    },
    {
      accessorKey: 'is_active',
      header: t('status'),
      cell: ({ row }) => (
        <Badge variant={row.original.is_active ? 'success' : 'secondary'}>
          {row.original.is_active ? t('active') : t('inactive')}
        </Badge>
      ),
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm"><MoreHorizontal className="h-4 w-4" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => router.push(`/coupons/${row.original.id}`)}>
              <Pencil className="mr-2 h-4 w-4" /> {t('edit')}
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive" onClick={() => setDeleteId(row.original.id)}>
              <Trash2 className="mr-2 h-4 w-4" /> {t('delete')}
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
        <Button asChild>
          <Link href="/coupons/new">
            <Plus className="mr-2 h-4 w-4" /> {t('addCoupon')}
          </Link>
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        searchPlaceholder={t('searchCoupons')}
        onSearchChange={setSearch}
        pageCount={data?.meta?.last_page || 1}
        currentPage={page}
        onPageChange={setPage}
      />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title={t('deleteConfirmTitle')}
        description={t('deleteConfirmDescription')}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        loading={deleteMutation.isPending}
        variant="destructive"
      />
    </div>
  );
}
