'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { DataTable } from '@/components/common/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { FileUploader } from '@/components/common/file-uploader';
import { ColumnDef } from '@tanstack/react-table';
import { Banner } from '@/types';
import { Plus, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bannerApi } from '@/lib/api';
import Image from 'next/image';
import { toast } from 'sonner';

export default function BannersPage() {
  const t = useTranslations('cms');
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ title: '', subtitle: '', link: '', position: '', is_active: true });

  const { data, isLoading } = useQuery({
    queryKey: ['banners', page],
    queryFn: () => bannerApi.list({ page, per_page: 20 }),
  });

  const createMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) => bannerApi.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['banners'] }); toast.success('Banner created'); setDialogOpen(false); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Record<string, unknown> }) => bannerApi.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['banners'] }); toast.success('Banner updated'); setDialogOpen(false); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => bannerApi.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['banners'] }); toast.success('Banner deleted'); setDeleteId(null); },
  });

  const openCreate = () => {
    setEditingBanner(null);
    setFormData({ title: '', subtitle: '', link: '', position: '', is_active: true });
    setDialogOpen(true);
  };

  const openEdit = (banner: Banner) => {
    setEditingBanner(banner);
    setFormData({
      title: banner.title,
      subtitle: banner.subtitle || '',
      link: banner.link_url || '',
      position: banner.position || '',
      is_active: banner.is_active,
    });
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (editingBanner) {
      updateMutation.mutate({ id: editingBanner.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const columns: ColumnDef<Banner>[] = [
    {
      accessorKey: 'image_url',
      header: '',
      cell: ({ row }) => (
        <div className="h-12 w-20 overflow-hidden rounded-md bg-muted">
          {row.original.image_url ? (
            <Image src={row.original.image_url} alt={row.original.title} width={80} height={48} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">—</div>
          )}
        </div>
      ),
      enableSorting: false,
    },
    { accessorKey: 'title', header: t('title') },
    { accessorKey: 'position', header: t('position'), cell: ({ row }) => row.original.position || '—' },
    {
      accessorKey: 'is_active',
      header: t('status'),
      cell: ({ row }) => <Badge variant={row.original.is_active ? 'success' : 'secondary'}>{row.original.is_active ? t('active') : t('inactive')}</Badge>,
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => openEdit(row.original)}><Pencil className="mr-2 h-4 w-4" /> Edit</DropdownMenuItem>
            <DropdownMenuItem className="text-destructive" onClick={() => setDeleteId(row.original.id)}><Trash2 className="mr-2 h-4 w-4" /> Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('banners')}</h1>
          <p className="text-muted-foreground">Manage promotional banners</p>
        </div>
        <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> Add Banner</Button>
      </div>

      <DataTable columns={columns} data={data?.data || []} isLoading={isLoading} pageCount={data?.meta?.last_page || 1} currentPage={page} onPageChange={setPage} />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editingBanner ? 'Edit Banner' : 'Add Banner'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Title</Label><Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} /></div>
            <div><Label>Subtitle</Label><Input value={formData.subtitle} onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })} /></div>
            <div><Label>Link URL</Label><Input value={formData.link} onChange={(e) => setFormData({ ...formData, link: e.target.value })} /></div>
            <div><Label>Position</Label><Input value={formData.position} onChange={(e) => setFormData({ ...formData, position: e.target.value })} placeholder="home_hero, sidebar" /></div>
            <div className="flex items-center gap-2">
              <Switch checked={formData.is_active} onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })} />
              <Label>Active</Label>
            </div>
            <FileUploader accept={{ 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] }} maxFiles={1} maxSize={5 * 1024 * 1024} onFilesChange={() => {}} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={createMutation.isPending || updateMutation.isPending}>
              {editingBanner ? 'Save' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)} title="Delete Banner" description="Are you sure you want to delete this banner?" onConfirm={() => deleteId && deleteMutation.mutate(deleteId)} loading={deleteMutation.isPending} variant="destructive" />
    </div>
  );
}
