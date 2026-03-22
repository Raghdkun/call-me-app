'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { DataTable } from '@/components/common/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ColumnDef } from '@tanstack/react-table';
import { formatDate } from '@/lib/utils';
import { Star, Check, X, MoreHorizontal } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { ENDPOINTS } from '@/lib/constants';
import { toast } from 'sonner';

interface Review {
  id: number;
  product_name: string;
  product_id: number;
  customer_name: string;
  customer_avatar?: string;
  rating: number;
  title?: string;
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export default function ReviewsPage() {
  const t = useTranslations('reviews');
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const { data, isLoading } = useQuery({
    queryKey: ['reviews', { page, search, status: statusFilter }],
    queryFn: () => apiClient.get(ENDPOINTS.REVIEWS, {
      params: { page, per_page: 20, search, ...(statusFilter !== 'all' && { status: statusFilter }) },
    }).then(r => r.data),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      apiClient.patch(`${ENDPOINTS.REVIEWS}/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      toast.success(t('statusUpdated'));
    },
    onError: () => toast.error(t('updateError')),
  });

  const RatingStars = ({ rating }: { rating: number }) => (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`}
        />
      ))}
    </div>
  );

  const columns: ColumnDef<Review>[] = [
    {
      accessorKey: 'customer_name',
      header: t('customer'),
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={row.original.customer_avatar} />
            <AvatarFallback>{row.original.customer_name?.charAt(0)}</AvatarFallback>
          </Avatar>
          <span className="font-medium">{row.original.customer_name}</span>
        </div>
      ),
    },
    {
      accessorKey: 'product_name',
      header: t('product'),
    },
    {
      accessorKey: 'rating',
      header: t('rating'),
      cell: ({ row }) => <RatingStars rating={row.original.rating} />,
    },
    {
      accessorKey: 'comment',
      header: t('comment'),
      cell: ({ row }) => (
        <p className="max-w-[300px] truncate text-sm text-muted-foreground">
          {row.original.comment}
        </p>
      ),
    },
    {
      accessorKey: 'status',
      header: t('status'),
      cell: ({ row }) => {
        const s = row.original.status;
        return (
          <Badge variant={s === 'approved' ? 'success' : s === 'rejected' ? 'destructive' : 'warning'}>
            {t(s)}
          </Badge>
        );
      },
    },
    {
      accessorKey: 'created_at',
      header: t('date'),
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
            {row.original.status !== 'approved' && (
              <DropdownMenuItem onClick={() => updateStatus.mutate({ id: row.original.id, status: 'approved' })}>
                <Check className="mr-2 h-4 w-4" /> {t('approve')}
              </DropdownMenuItem>
            )}
            {row.original.status !== 'rejected' && (
              <DropdownMenuItem className="text-destructive" onClick={() => updateStatus.mutate({ id: row.original.id, status: 'rejected' })}>
                <X className="mr-2 h-4 w-4" /> {t('reject')}
              </DropdownMenuItem>
            )}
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

      <div className="flex gap-2">
        {['all', 'pending', 'approved', 'rejected'].map((status) => (
          <Button
            key={status}
            variant={statusFilter === status ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter(status)}
          >
            {status === 'all' ? t('all') : t(status)}
          </Button>
        ))}
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        searchPlaceholder={t('searchReviews')}
        onSearchChange={setSearch}
        pageCount={data?.meta?.last_page || 1}
        currentPage={page}
        onPageChange={setPage}
      />
    </div>
  );
}
