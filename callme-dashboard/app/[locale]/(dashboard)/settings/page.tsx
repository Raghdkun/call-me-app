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

interface GeneralSettings {
  store_name: string;
  store_email: string;
  store_phone: string;
  store_address: string;
  store_description: string;
  logo: string;
  favicon: string;
  timezone: string;
  date_format: string;
  currency: string;
}

export default function GeneralSettingsPage() {
  const t = useTranslations('settings');
  const { data: settings, isLoading } = useSettings('general');
  const updateMutation = useUpdateSettings('general');

  const form = useForm<GeneralSettings>({
    defaultValues: {
      store_name: '', store_email: '', store_phone: '', store_address: '',
      store_description: '', logo: '', favicon: '', timezone: 'UTC',
      date_format: 'YYYY-MM-DD', currency: 'USD',
    },
  });

  useEffect(() => {
    if (settings) form.reset(settings);
  }, [settings, form]);

  const onSubmit = (data: GeneralSettings) => {
    updateMutation.mutate(data, {
      onSuccess: () => toast.success(t('saved')),
      onError: () => toast.error(t('saveFailed')),
    });
  };

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">{t('general')}</h1>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t('storeInformation')}</CardTitle>
              <CardDescription>{t('storeInfoDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <FormField control={form.control} name="store_name" render={({ field }) => (
                  <FormItem><FormLabel>{t('storeName')}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="store_email" render={({ field }) => (
                  <FormItem><FormLabel>{t('storeEmail')}</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="store_phone" render={({ field }) => (
                  <FormItem><FormLabel>{t('storePhone')}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="timezone" render={({ field }) => (
                  <FormItem><FormLabel>{t('timezone')}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              <FormField control={form.control} name="store_address" render={({ field }) => (
                <FormItem><FormLabel>{t('storeAddress')}</FormLabel><FormControl><Textarea rows={2} {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="store_description" render={({ field }) => (
                <FormItem><FormLabel>{t('storeDescription')}</FormLabel><FormControl><Textarea rows={3} {...field} /></FormControl><FormMessage /></FormItem>
              )} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('branding')}</CardTitle>
              <CardDescription>{t('brandingDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2">
              <FormField control={form.control} name="logo" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('logo')}</FormLabel>
                  <FormControl>
                    <FileUploader accept="image/*" value={field.value ? [field.value] : []} onChange={(files) => field.onChange(files[0] || '')} maxFiles={1} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="favicon" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('favicon')}</FormLabel>
                  <FormControl>
                    <FileUploader accept="image/*" value={field.value ? [field.value] : []} onChange={(files) => field.onChange(files[0] || '')} maxFiles={1} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('regional')}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3">
              <FormField control={form.control} name="currency" render={({ field }) => (
                <FormItem><FormLabel>{t('defaultCurrency')}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="date_format" render={({ field }) => (
                <FormItem><FormLabel>{t('dateFormat')}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="timezone" render={({ field }) => (
                <FormItem><FormLabel>{t('timezone')}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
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
