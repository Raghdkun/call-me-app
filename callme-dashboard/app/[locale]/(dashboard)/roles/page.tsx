'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { DataTable } from '@/components/common/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { ColumnDef } from '@tanstack/react-table';
import { Plus, MoreHorizontal, Pencil, Trash2, Shield } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { roleApi } from '@/lib/api';
import { Role } from '@/types';
import Link from 'next/link';
import { toast } from 'sonner';

export default function RolesPage() {
  const t = useTranslations('roles');
  const router = useRouter();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['roles'],
    queryFn: () => roleApi.list({ per_page: 100 }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => roleApi.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['roles'] }); toast.success(t('deleteSuccess')); setDeleteId(null); },
    onError: () => toast.error(t('deleteError')),
  });

  const columns: ColumnDef<Role>[] = [
    {
      accessorKey: 'name',
      header: t('name'),
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-muted-foreground" />
          <span className="font-medium">{row.original.name}</span>
        </div>
      ),
    },
    {
      accessorKey: 'description',
      header: t('description'),
      cell: ({ row }) => <p className="max-w-[300px] truncate text-sm text-muted-foreground">{row.original.description || '—'}</p>,
    },
    {
      accessorKey: 'permissions',
      header: t('permissions'),
      cell: ({ row }) => <Badge variant="secondary">{row.original.permissions?.length || 0} permissions</Badge>,
    },
    {
      accessorKey: 'users_count',
      header: t('users'),
      cell: ({ row }) => <Badge variant="outline">{row.original.users_count || 0} users</Badge>,
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => router.push(`/roles/${row.original.id}`)}><Pencil className="mr-2 h-4 w-4" /> {t('edit')}</DropdownMenuItem>
            <DropdownMenuItem className="text-destructive" onClick={() => setDeleteId(row.original.id)}><Trash2 className="mr-2 h-4 w-4" /> {t('delete')}</DropdownMenuItem>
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
        <Button asChild><Link href="/roles/new"><Plus className="mr-2 h-4 w-4" /> {t('addRole')}</Link></Button>
      </div>

      <DataTable columns={columns} data={data?.data || []} isLoading={isLoading} />

      <ConfirmDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)} title={t('deleteConfirmTitle')} description={t('deleteConfirmDescription')} onConfirm={() => deleteId && deleteMutation.mutate(deleteId)} loading={deleteMutation.isPending} variant="destructive" />
    </div>
  );
}
