'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { FileUploader } from '@/components/common/file-uploader';
import { PageSkeleton } from '@/components/common/loading-skeletons';
import { useSettings, useUpdateSettings } from '@/hooks/useSettings';
import { toast } from 'sonner';

interface MetadataSettings {
  site_title: string;
  site_description: string;
  meta_keywords: string;
  og_title: string;
  og_description: string;
  og_image: string;
  twitter_card: string;
  twitter_site: string;
  google_analytics_id: string;
  facebook_pixel_id: string;
  robots_txt: string;
  head_scripts: string;
  body_scripts: string;
}

export default function MetadataPage() {
  const t = useTranslations('settings');
  const { data: settings, isLoading } = useSettings('metadata');
  const updateMutation = useUpdateSettings('metadata');

  const form = useForm<MetadataSettings>({
    defaultValues: {
      site_title: '', site_description: '', meta_keywords: '',
      og_title: '', og_description: '', og_image: '',
      twitter_card: 'summary_large_image', twitter_site: '',
      google_analytics_id: '', facebook_pixel_id: '',
      robots_txt: '', head_scripts: '', body_scripts: '',
    },
  });

  useEffect(() => {
    if (settings) form.reset(settings);
  }, [settings, form]);

  const onSubmit = (data: MetadataSettings) => {
    updateMutation.mutate(data, {
      onSuccess: () => toast.success(t('saved')),
      onError: () => toast.error(t('saveFailed')),
    });
  };

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">{t('metadata')}</h1>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>SEO</CardTitle>
              <CardDescription>{t('seoDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField control={form.control} name="site_title" render={({ field }) => (
                <FormItem><FormLabel>{t('siteTitle')}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="site_description" render={({ field }) => (
                <FormItem><FormLabel>{t('siteDescription')}</FormLabel><FormControl><Textarea rows={3} {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="meta_keywords" render={({ field }) => (
                <FormItem><FormLabel>{t('metaKeywords')}</FormLabel><FormControl><Input placeholder="keyword1, keyword2, keyword3" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Open Graph</CardTitle>
              <CardDescription>{t('ogDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField control={form.control} name="og_title" render={({ field }) => (
                <FormItem><FormLabel>{t('ogTitle')}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="og_description" render={({ field }) => (
                <FormItem><FormLabel>{t('ogDescription')}</FormLabel><FormControl><Textarea rows={2} {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="og_image" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('ogImage')}</FormLabel>
                  <FormControl>
                    <FileUploader accept="image/*" value={field.value ? [field.value] : []} onChange={(files) => field.onChange(files[0] || '')} maxFiles={1} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Twitter</CardTitle></CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <FormField control={form.control} name="twitter_card" render={({ field }) => (
                <FormItem><FormLabel>{t('twitterCard')}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="twitter_site" render={({ field }) => (
                <FormItem><FormLabel>{t('twitterSite')}</FormLabel><FormControl><Input placeholder="@yourstore" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>{t('analytics')}</CardTitle></CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <FormField control={form.control} name="google_analytics_id" render={({ field }) => (
                <FormItem><FormLabel>Google Analytics ID</FormLabel><FormControl><Input placeholder="G-XXXXXXXXXX" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="facebook_pixel_id" render={({ field }) => (
                <FormItem><FormLabel>Facebook Pixel ID</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>{t('customScripts')}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <FormField control={form.control} name="head_scripts" render={({ field }) => (
                <FormItem><FormLabel>{t('headScripts')}</FormLabel><FormControl><Textarea rows={5} className="font-mono text-sm" placeholder="<!-- Scripts injected in <head> -->" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="body_scripts" render={({ field }) => (
                <FormItem><FormLabel>{t('bodyScripts')}</FormLabel><FormControl><Textarea rows={5} className="font-mono text-sm" placeholder="<!-- Scripts injected before </body> -->" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? t('saving') : t('saveChanges')}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
