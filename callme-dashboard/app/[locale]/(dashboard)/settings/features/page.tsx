'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Form, FormControl, FormField, FormItem, FormLabel, FormDescription } from '@/components/ui/form';
import { PageSkeleton } from '@/components/common/loading-skeletons';
import { useSettings, useUpdateSettings } from '@/hooks/useSettings';
import { toast } from 'sonner';

interface FeatureSettings {
  enable_reviews: boolean;
  enable_wishlist: boolean;
  enable_compare: boolean;
  enable_coupons: boolean;
  enable_guest_checkout: boolean;
  enable_stock_management: boolean;
  enable_multi_currency: boolean;
  enable_multi_language: boolean;
  enable_notifications: boolean;
  enable_loyalty_points: boolean;
  maintenance_mode: boolean;
}

const FEATURES: { key: keyof FeatureSettings; descKey: string }[] = [
  { key: 'enable_reviews', descKey: 'reviewsDesc' },
  { key: 'enable_wishlist', descKey: 'wishlistDesc' },
  { key: 'enable_compare', descKey: 'compareDesc' },
  { key: 'enable_coupons', descKey: 'couponsDesc' },
  { key: 'enable_guest_checkout', descKey: 'guestCheckoutDesc' },
  { key: 'enable_stock_management', descKey: 'stockManagementDesc' },
  { key: 'enable_multi_currency', descKey: 'multiCurrencyDesc' },
  { key: 'enable_multi_language', descKey: 'multiLanguageDesc' },
  { key: 'enable_notifications', descKey: 'notificationsDesc' },
  { key: 'enable_loyalty_points', descKey: 'loyaltyPointsDesc' },
];

export default function FeaturesSettingsPage() {
  const t = useTranslations('settings');
  const { data: settings, isLoading } = useSettings('features');
  const updateMutation = useUpdateSettings('features');

  const form = useForm<FeatureSettings>({
    defaultValues: {
      enable_reviews: true, enable_wishlist: true, enable_compare: true,
      enable_coupons: true, enable_guest_checkout: false, enable_stock_management: true,
      enable_multi_currency: false, enable_multi_language: false, enable_notifications: true,
      enable_loyalty_points: false, maintenance_mode: false,
    },
  });

  useEffect(() => {
    if (settings) form.reset(settings);
  }, [settings, form]);

  const onSubmit = (data: FeatureSettings) => {
    updateMutation.mutate(data, {
      onSuccess: () => toast.success(t('saved')),
      onError: () => toast.error(t('saveFailed')),
    });
  };

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">{t('features')}</h1>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t('featureToggles')}</CardTitle>
              <CardDescription>{t('featureTogglesDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {FEATURES.map(({ key, descKey }) => (
                <FormField key={key} control={form.control} name={key} render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">{t(key)}</FormLabel>
                      <FormDescription>{t(descKey)}</FormDescription>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )} />
              ))}
            </CardContent>
          </Card>

          <Card className="border-destructive">
            <CardHeader>
              <CardTitle className="text-destructive">{t('maintenanceMode')}</CardTitle>
              <CardDescription>{t('maintenanceModeDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <FormField control={form.control} name="maintenance_mode" render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border border-destructive/50 bg-destructive/5 p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">{t('enableMaintenanceMode')}</FormLabel>
                    <FormDescription>{t('maintenanceModeWarning')}</FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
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
