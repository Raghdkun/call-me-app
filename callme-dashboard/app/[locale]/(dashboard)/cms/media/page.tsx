'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileUploader } from '@/components/common/file-uploader';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { formatDate } from '@/lib/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { mediaApi } from '@/lib/api';
import { MediaFile } from '@/types';
import { Grid3X3, List, Trash2, Copy, Search, Image as ImageIcon, FileText, Film, Music } from 'lucide-react';
import Image from 'next/image';
import { toast } from 'sonner';

function getFileIcon(mimeType: string) {
  if (mimeType.startsWith('image/')) return ImageIcon;
  if (mimeType.startsWith('video/')) return Film;
  if (mimeType.startsWith('audio/')) return Music;
  return FileText;
}

export default function MediaLibraryPage() {
  const t = useTranslations('cms');
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['media', { page, search }],
    queryFn: () => mediaApi.list({ page, per_page: 24, search }),
  });

  const uploadMutation = useMutation({
    mutationFn: (files: File[]) => {
      const formData = new FormData();
      files.forEach((f) => formData.append('files[]', f));
      return mediaApi.upload(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media'] });
      toast.success('Files uploaded successfully');
    },
    onError: () => toast.error('Upload failed'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => mediaApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media'] });
      toast.success('File deleted');
      setDeleteId(null);
    },
  });

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success('URL copied to clipboard');
  };

  const files: MediaFile[] = data?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('media')}</h1>
          <p className="text-muted-foreground">Upload and manage media files</p>
        </div>
        <div className="flex gap-2">
          <Button variant={viewMode === 'grid' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('grid')}>
            <Grid3X3 className="h-4 w-4" />
          </Button>
          <Button variant={viewMode === 'list' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('list')}>
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle>Upload Files</CardTitle></CardHeader>
        <CardContent>
          <FileUploader
            accept={{ 'image/*': [], 'video/*': [], 'application/pdf': [] }}
            maxFiles={20}
            maxSize={50 * 1024 * 1024}
            onFilesChange={(files) => files.length > 0 && uploadMutation.mutate(files)}
          />
        </CardContent>
      </Card>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search files..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <p className="text-sm text-muted-foreground">{data?.meta?.total || 0} files</p>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {files.map((file) => {
            const FileIcon = getFileIcon(file.mime_type);
            return (
              <div key={file.id} className="group relative rounded-lg border overflow-hidden">
                <div className="aspect-square bg-muted flex items-center justify-center">
                  {file.mime_type.startsWith('image/') ? (
                    <Image src={file.url} alt={file.original_name} fill className="object-cover" />
                  ) : (
                    <FileIcon className="h-10 w-10 text-muted-foreground" />
                  )}
                </div>
                <div className="p-2">
                  <p className="text-xs font-medium truncate">{file.original_name}</p>
                  <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(0)} KB</p>
                </div>
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <Button size="sm" variant="secondary" onClick={() => copyUrl(file.url)}>
                    <Copy className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => setDeleteId(file.id)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2">
          {files.map((file) => {
            const FileIcon = getFileIcon(file.mime_type);
            return (
              <div key={file.id} className="flex items-center gap-4 rounded-lg border p-3">
                <div className="h-10 w-10 rounded bg-muted flex items-center justify-center overflow-hidden">
                  {file.mime_type.startsWith('image/') ? (
                    <Image src={file.url} alt={file.original_name} width={40} height={40} className="object-cover" />
                  ) : (
                    <FileIcon className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{file.original_name}</p>
                  <p className="text-xs text-muted-foreground">{file.mime_type} • {(file.size / 1024).toFixed(0)} KB • {formatDate(file.created_at)}</p>
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => copyUrl(file.url)}>
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setDeleteId(file.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {(data?.meta?.last_page || 1) > 1 && (
        <div className="flex justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
          <span className="flex items-center text-sm px-3">Page {page} of {data?.meta?.last_page || 1}</span>
          <Button variant="outline" size="sm" disabled={page >= (data?.meta?.last_page || 1)} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}

      <ConfirmDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)} title="Delete File" description="This file will be permanently deleted." onConfirm={() => deleteId && deleteMutation.mutate(deleteId)} loading={deleteMutation.isPending} variant="destructive" />
    </div>
  );
}
