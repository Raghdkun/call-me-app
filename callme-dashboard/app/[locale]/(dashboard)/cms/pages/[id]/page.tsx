'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { PageSkeleton } from '@/components/common/loading-skeletons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { cmsPageApi } from '@/lib/api';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

interface PageFormData {
  title: string;
  slug: string;
  content: string;
  meta_title?: string;
  meta_description?: string;
  status: 'published' | 'draft';
}

export default function EditCmsPage() {
  const t = useTranslations('cms');
  const router = useRouter();
  const params = useParams();
  const queryClient = useQueryClient();
  const pageId = params.id === 'new' ? null : Number(params.id);

  const { data: pageData, isLoading } = useQuery({
    queryKey: ['cms-page', pageId],
    queryFn: () => cmsPageApi.getById(pageId!),
    enabled: !!pageId,
  });

  const form = useForm<PageFormData>({
    defaultValues: { title: '', slug: '', content: '', meta_title: '', meta_description: '', status: 'draft' as const },
  });

  useEffect(() => {
    if (pageData?.data) {
      const p = pageData.data;
      form.reset({
        title: p.title,
        slug: p.slug,
        content: p.content || '',
        meta_title: p.meta_title || '',
        meta_description: p.meta_description || '',
        status: p.status,
      });
    }
  }, [pageData, form]);

  const saveMutation = useMutation({
    mutationFn: (data: PageFormData) =>
      pageId ? cmsPageApi.update(pageId, data as unknown as Record<string, unknown>) : cmsPageApi.create(data as unknown as Record<string, unknown>),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cms-pages'] });
      toast.success(pageId ? 'Page updated' : 'Page created');
      router.push('/cms/pages');
    },
    onError: () => toast.error('Failed to save page'),
  });

  if (pageId && isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/cms/pages"><ArrowLeft className="mr-2 h-4 w-4" /> Back</Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">{pageId ? 'Edit Page' : 'New Page'}</h1>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit((data) => saveMutation.mutate(data))} className="space-y-6 max-w-3xl">
          <Card>
            <CardHeader><CardTitle>Page Content</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <FormField control={form.control} name="title" render={({ field }) => (
                <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="slug" render={({ field }) => (
                <FormItem><FormLabel>Slug</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="content" render={({ field }) => (
                <FormItem><FormLabel>Content</FormLabel><FormControl><Textarea rows={12} {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="status" render={({ field }) => (
                <FormItem className="flex items-center gap-2">
                  <FormControl><Switch checked={field.value === 'published'} onCheckedChange={(checked) => field.onChange(checked ? 'published' : 'draft')} /></FormControl>
                  <FormLabel className="!mt-0">Published</FormLabel>
                </FormItem>
              )} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>SEO</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <FormField control={form.control} name="meta_title" render={({ field }) => (
                <FormItem><FormLabel>Meta Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="meta_description" render={({ field }) => (
                <FormItem><FormLabel>Meta Description</FormLabel><FormControl><Textarea rows={3} {...field} /></FormControl><FormMessage /></FormItem>
              )} />
            </CardContent>
          </Card>

          <div className="flex justify-end gap-3">
            <Button variant="outline" type="button" onClick={() => router.back()}>Cancel</Button>
            <Button type="submit" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? 'Saving...' : pageId ? 'Save Changes' : 'Create Page'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
