'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { DataTable } from '@/components/common/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { formatDate } from '@/lib/utils';
import { ColumnDef } from '@tanstack/react-table';
import { User } from '@/types';
import { Plus, MoreHorizontal, Pencil, Trash2, Shield } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi } from '@/lib/api';
import Link from 'next/link';
import { toast } from 'sonner';

export default function UsersPage() {
  const t = useTranslations('users');
  const router = useRouter();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['users', { page, search }],
    queryFn: () => userApi.list({ page, per_page: 20, search }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => userApi.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['users'] }); toast.success(t('deleteSuccess')); setDeleteId(null); },
    onError: () => toast.error(t('deleteError')),
  });

  const columns: ColumnDef<User>[] = [
    {
      accessorKey: 'name',
      header: t('name'),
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
      accessorKey: 'role',
      header: t('role'),
      cell: ({ row }) => (
        <Badge variant="outline">
          <Shield className="mr-1 h-3 w-3" />
          {row.original.role?.display_name || row.original.role?.name || '—'}
        </Badge>
      ),
    },
    {
      accessorKey: 'email_verified_at',
      header: t('status'),
      cell: ({ row }) => (
        <Badge variant={row.original.email_verified_at ? 'success' : 'secondary'}>
          {row.original.email_verified_at ? t('verified') : t('unverified')}
        </Badge>
      ),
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
          <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => router.push(`/users/${row.original.id}`)}><Pencil className="mr-2 h-4 w-4" /> {t('edit')}</DropdownMenuItem>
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
        <div className="flex gap-2">
          <Button variant="outline" asChild><Link href="/roles"><Shield className="mr-2 h-4 w-4" /> {t('manageRoles')}</Link></Button>
          <Button asChild><Link href="/users/new"><Plus className="mr-2 h-4 w-4" /> {t('addUser')}</Link></Button>
        </div>
      </div>

      <DataTable columns={columns} data={data?.data || []} isLoading={isLoading} searchPlaceholder={t('searchUsers')} onSearchChange={setSearch} pageCount={data?.meta?.last_page || 1} currentPage={page} onPageChange={setPage} />

      <ConfirmDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)} title={t('deleteConfirmTitle')} description={t('deleteConfirmDescription')} onConfirm={() => deleteId && deleteMutation.mutate(deleteId)} loading={deleteMutation.isPending} variant="destructive" />
    </div>
  );
}
