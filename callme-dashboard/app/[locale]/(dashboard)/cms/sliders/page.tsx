'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { DataTable } from '@/components/common/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { ColumnDef } from '@tanstack/react-table';
import { Slider } from '@/types';
import { Plus, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sliderApi } from '@/lib/api';
import Link from 'next/link';
import { toast } from 'sonner';

export default function SlidersPage() {
  const t = useTranslations('cms');
  const router = useRouter();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['sliders', page],
    queryFn: () => sliderApi.list({ page, per_page: 20 }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => sliderApi.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['sliders'] }); toast.success('Slider deleted'); setDeleteId(null); },
  });

  const columns: ColumnDef<Slider>[] = [
    { accessorKey: 'name', header: 'Name', cell: ({ row }) => <p className="font-medium">{row.original.name}</p> },
    { accessorKey: 'position', header: 'Position', cell: ({ row }) => row.original.position || '—' },
    { accessorKey: 'slides_count', header: 'Slides', cell: ({ row }) => <Badge variant="secondary">{row.original.slides_count ?? row.original.items?.length ?? 0}</Badge> },
    {
      accessorKey: 'is_active',
      header: 'Status',
      cell: ({ row }) => <Badge variant={row.original.is_active ? 'success' : 'secondary'}>{row.original.is_active ? 'Active' : 'Inactive'}</Badge>,
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => router.push(`/cms/sliders/${row.original.id}`)}><Pencil className="mr-2 h-4 w-4" /> Edit</DropdownMenuItem>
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
          <h1 className="text-3xl font-bold tracking-tight">{t('sliders')}</h1>
          <p className="text-muted-foreground">Manage image sliders and carousels</p>
        </div>
        <Button asChild><Link href="/cms/sliders/new"><Plus className="mr-2 h-4 w-4" /> Add Slider</Link></Button>
      </div>

      <DataTable columns={columns} data={data?.data || []} isLoading={isLoading} pageCount={data?.meta?.last_page || 1} currentPage={page} onPageChange={setPage} />

      <ConfirmDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)} title="Delete Slider" description="This will delete the slider and all its slides." onConfirm={() => deleteId && deleteMutation.mutate(deleteId)} loading={deleteMutation.isPending} variant="destructive" />
    </div>
  );
}
