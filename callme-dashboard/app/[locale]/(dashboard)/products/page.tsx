'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useProducts, useDeleteProduct } from '@/hooks/useProducts';
import { DataTable } from '@/components/common/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ColumnDef } from '@tanstack/react-table';
import { Product } from '@/types';
import { Plus, MoreHorizontal, Pencil, Trash2, Eye, Upload } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Link from 'next/link';
import Image from 'next/image';
import { toast } from 'sonner';

export default function ProductsPage() {
  const t = useTranslations('products');
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading } = useProducts({ page, per_page: 20, search });
  const deleteProduct = useDeleteProduct();

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteProduct.mutateAsync(deleteId);
      toast.success(t('deleteSuccess'));
      setDeleteId(null);
    } catch {
      toast.error(t('deleteError'));
    }
  };

  const columns: ColumnDef<Product>[] = [
    {
      accessorKey: 'images',
      header: '',
      cell: ({ row }) => {
        const primaryImage = row.original.images?.find(img => img.is_primary) ?? row.original.images?.[0];
        return (
        <div className="h-10 w-10 overflow-hidden rounded-md bg-muted">
          {primaryImage ? (
            <Image
              src={primaryImage.url}
              alt={row.original.name}
              width={40}
              height={40}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
              N/A
            </div>
          )}
        </div>
      );
      },
      enableSorting: false,
    },
    {
      accessorKey: 'name',
      header: t('name'),
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.name}</p>
          <p className="text-xs text-muted-foreground">{row.original.sku}</p>
        </div>
      ),
    },
    {
      accessorKey: 'price',
      header: t('price'),
      cell: ({ row }) => (
        <div>
          <p>{formatCurrency(row.original.price)}</p>
          {row.original.compare_at_price && (
            <p className="text-xs text-muted-foreground line-through">
              {formatCurrency(row.original.compare_at_price)}
            </p>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'stock_quantity',
      header: t('stock'),
      cell: ({ row }) => {
        const qty = row.original.stock_quantity;
        return (
          <Badge variant={qty <= 0 ? 'destructive' : qty <= 10 ? 'warning' : 'default'}>
            {qty}
          </Badge>
        );
      },
    },
    {
      accessorKey: 'category',
      header: t('category'),
      cell: ({ row }) => row.original.category?.name || '—',
    },
    {
      accessorKey: 'status',
      header: t('status'),
      cell: ({ row }) => {
        const status = row.original.status;
        const variant = status === 'published' ? 'success' : status === 'draft' ? 'secondary' : 'destructive';
        return <Badge variant={variant}>{t(status)}</Badge>;
      },
    },
    {
      accessorKey: 'created_at',
      header: t('createdAt'),
      cell: ({ row }) => formatDate(row.original.created_at),
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => router.push(`/products/${row.original.id}`)}>
              <Pencil className="mr-2 h-4 w-4" /> {t('edit')}
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive"
              onClick={() => setDeleteId(row.original.id)}
            >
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
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/products/import">
              <Upload className="mr-2 h-4 w-4" /> {t('import')}
            </Link>
          </Button>
          <Button asChild>
            <Link href="/products/new">
              <Plus className="mr-2 h-4 w-4" /> {t('addProduct')}
            </Link>
          </Button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        searchPlaceholder={t('searchProducts')}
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
        onConfirm={handleDelete}
        loading={deleteProduct.isPending}
        variant="destructive"
      />
    </div>
  );
}
