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
import { Bell, ShoppingCart, Package, Users, MessageSquare, AlertTriangle } from 'lucide-react';

interface NotificationSettings {
  new_order: boolean;
  order_status_change: boolean;
  low_stock_alert: boolean;
  new_customer: boolean;
  new_review: boolean;
  new_contact_message: boolean;
  daily_summary: boolean;
  weekly_report: boolean;
  push_enabled: boolean;
  email_enabled: boolean;
  sms_enabled: boolean;
}

const NOTIFICATION_GROUPS = [
  {
    title: 'orders',
    icon: ShoppingCart,
    items: [
      { key: 'new_order' as const, descKey: 'newOrderDesc' },
      { key: 'order_status_change' as const, descKey: 'orderStatusChangeDesc' },
    ],
  },
  {
    title: 'inventory',
    icon: Package,
    items: [
      { key: 'low_stock_alert' as const, descKey: 'lowStockAlertDesc' },
    ],
  },
  {
    title: 'customers',
    icon: Users,
    items: [
      { key: 'new_customer' as const, descKey: 'newCustomerDesc' },
      { key: 'new_review' as const, descKey: 'newReviewDesc' },
      { key: 'new_contact_message' as const, descKey: 'newContactMessageDesc' },
    ],
  },
  {
    title: 'reports',
    icon: AlertTriangle,
    items: [
      { key: 'daily_summary' as const, descKey: 'dailySummaryDesc' },
      { key: 'weekly_report' as const, descKey: 'weeklyReportDesc' },
    ],
  },
];

export default function NotificationSettingsPage() {
  const t = useTranslations('settings');
  const { data: settings, isLoading } = useSettings('notifications');
  const updateMutation = useUpdateSettings('notifications');

  const form = useForm<NotificationSettings>({
    defaultValues: {
      new_order: true, order_status_change: true, low_stock_alert: true,
      new_customer: true, new_review: true, new_contact_message: true,
      daily_summary: false, weekly_report: true, push_enabled: true,
      email_enabled: true, sms_enabled: false,
    },
  });

  useEffect(() => {
    if (settings) form.reset(settings);
  }, [settings, form]);

  const onSubmit = (data: NotificationSettings) => {
    updateMutation.mutate(data, {
      onSuccess: () => toast.success(t('saved')),
      onError: () => toast.error(t('saveFailed')),
    });
  };

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">{t('notifications')}</h1>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Bell className="h-5 w-5" />{t('channels')}</CardTitle>
              <CardDescription>{t('channelsDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {(['push_enabled', 'email_enabled', 'sms_enabled'] as const).map((key) => (
                <FormField key={key} control={form.control} name={key} render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">{t(key)}</FormLabel>
                      <FormDescription>{t(`${key}Desc`)}</FormDescription>
                    </div>
                    <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                  </FormItem>
                )} />
              ))}
            </CardContent>
          </Card>

          {NOTIFICATION_GROUPS.map((group) => (
            <Card key={group.title}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 capitalize"><group.icon className="h-5 w-5" />{t(group.title)}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {group.items.map(({ key, descKey }) => (
                  <FormField key={key} control={form.control} name={key} render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">{t(key)}</FormLabel>
                        <FormDescription>{t(descKey)}</FormDescription>
                      </div>
                      <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                    </FormItem>
                  )} />
                ))}
              </CardContent>
            </Card>
          ))}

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
