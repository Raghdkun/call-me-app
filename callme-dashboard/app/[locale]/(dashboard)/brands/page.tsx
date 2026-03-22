'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useBrands, useCreateBrand, useUpdateBrand, useDeleteBrand } from '@/hooks/useProducts';
import { DataTable } from '@/components/common/data-table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { ColumnDef } from '@tanstack/react-table';
import { Plus, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import Image from 'next/image';
import { Brand } from '@/types';

export default function BrandsPage() {
  const t = useTranslations('brands');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ name: '', slug: '', description: '' });

  const { data, isLoading } = useBrands({ page, per_page: 20, search });
  const createBrand = useCreateBrand();
  const updateBrand = useUpdateBrand();
  const deleteBrand = useDeleteBrand();

  const openCreate = () => {
    setEditingBrand(null);
    setFormData({ name: '', slug: '', description: '' });
    setDialogOpen(true);
  };

  const openEdit = (brand: Brand) => {
    setEditingBrand(brand);
    setFormData({ name: brand.name, slug: brand.slug, description: brand.description || '' });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    try {
      if (editingBrand) {
        await updateBrand.mutateAsync({ id: editingBrand.id, data: formData });
        toast.success(t('updateSuccess'));
      } else {
        await createBrand.mutateAsync(formData);
        toast.success(t('createSuccess'));
      }
      setDialogOpen(false);
    } catch {
      toast.error(editingBrand ? t('updateError') : t('createError'));
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteBrand.mutateAsync(deleteId);
      toast.success(t('deleteSuccess'));
      setDeleteId(null);
    } catch {
      toast.error(t('deleteError'));
    }
  };

  const columns: ColumnDef<Brand>[] = [
    {
      accessorKey: 'logo_url',
      header: '',
      cell: ({ row }) => (
        <div className="h-10 w-10 overflow-hidden rounded-md bg-muted">
          {row.original.logo_url ? (
            <Image src={row.original.logo_url} alt={row.original.name} width={40} height={40} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs font-bold text-muted-foreground">
              {row.original.name.charAt(0)}
            </div>
          )}
        </div>
      ),
      enableSorting: false,
    },
    {
      accessorKey: 'name',
      header: t('name'),
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.name}</p>
          <p className="text-xs text-muted-foreground">/{row.original.slug}</p>
        </div>
      ),
    },
    {
      accessorKey: 'products_count',
      header: t('products'),
      cell: ({ row }) => <Badge variant="secondary">{row.original.products_count || 0}</Badge>,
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
            <DropdownMenuItem onClick={() => openEdit(row.original)}>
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
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" /> {t('addBrand')}
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        searchPlaceholder={t('searchBrands')}
        onSearchChange={setSearch}
        pageCount={data?.meta?.last_page || 1}
        currentPage={page}
        onPageChange={setPage}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingBrand ? t('editBrand') : t('addBrand')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>{t('name')}</Label>
              <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            </div>
            <div>
              <Label>{t('slug')}</Label>
              <Input value={formData.slug} onChange={(e) => setFormData({ ...formData, slug: e.target.value })} />
            </div>
            <div>
              <Label>{t('description')}</Label>
              <Input value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>{t('cancel')}</Button>
            <Button onClick={handleSubmit} disabled={createBrand.isPending || updateBrand.isPending}>
              {editingBrand ? t('save') : t('create')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title={t('deleteConfirmTitle')}
        description={t('deleteConfirmDescription')}
        onConfirm={handleDelete}
        loading={deleteBrand.isPending}
        variant="destructive"
      />
    </div>
  );
}
