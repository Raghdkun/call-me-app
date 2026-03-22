'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useForm, useFieldArray } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { PageSkeleton } from '@/components/common/loading-skeletons';
import { useSettings, useUpdateSettings } from '@/hooks/useSettings';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface PaymentMethod {
  name: string;
  provider: string;
  api_key: string;
  secret_key: string;
  is_active: boolean;
  is_test_mode: boolean;
}

interface PaymentSettings {
  methods: PaymentMethod[];
}

export default function PaymentSettingsPage() {
  const t = useTranslations('settings');
  const { data: settings, isLoading } = useSettings('payment');
  const updateMutation = useUpdateSettings('payment');

  const form = useForm<PaymentSettings>({
    defaultValues: { methods: [] },
  });

  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'methods' });

  useEffect(() => {
    if (settings?.methods) form.reset({ methods: settings.methods });
  }, [settings, form]);

  const onSubmit = (data: PaymentSettings) => {
    updateMutation.mutate(data, {
      onSuccess: () => toast.success(t('saved')),
      onError: () => toast.error(t('saveFailed')),
    });
  };

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">{t('payment')}</h1>
        <Button onClick={() => append({ name: '', provider: '', api_key: '', secret_key: '', is_active: true, is_test_mode: true })}>
          <Plus className="mr-2 h-4 w-4" /> {t('addMethod')}
        </Button>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {fields.length === 0 && (
            <Card>
              <CardContent className="flex items-center justify-center py-12 text-muted-foreground">
                {t('noPaymentMethods')}
              </CardContent>
            </Card>
          )}

          {fields.map((field, index) => (
            <Card key={field.id}>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>{form.watch(`methods.${index}.name`) || t('newMethod')}</CardTitle>
                  <CardDescription>{form.watch(`methods.${index}.provider`)}</CardDescription>
                </div>
                <div className="flex items-center gap-3">
                  <FormField control={form.control} name={`methods.${index}.is_active`} render={({ field: f }) => (
                    <FormItem className="flex items-center gap-2">
                      <FormLabel className="text-xs">{t('active')}</FormLabel>
                      <FormControl><Switch checked={f.value} onCheckedChange={f.onChange} /></FormControl>
                    </FormItem>
                  )} />
                  <Button variant="ghost" size="icon" type="button" onClick={() => remove(index)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField control={form.control} name={`methods.${index}.name`} render={({ field: f }) => (
                    <FormItem><FormLabel>{t('methodName')}</FormLabel><FormControl><Input placeholder="e.g. Stripe" {...f} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name={`methods.${index}.provider`} render={({ field: f }) => (
                    <FormItem><FormLabel>{t('provider')}</FormLabel><FormControl><Input placeholder="e.g. stripe, paypal" {...f} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name={`methods.${index}.api_key`} render={({ field: f }) => (
                    <FormItem><FormLabel>{t('apiKey')}</FormLabel><FormControl><Input type="password" {...f} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name={`methods.${index}.secret_key`} render={({ field: f }) => (
                    <FormItem><FormLabel>{t('secretKey')}</FormLabel><FormControl><Input type="password" {...f} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <FormField control={form.control} name={`methods.${index}.is_test_mode`} render={({ field: f }) => (
                  <FormItem className="flex items-center gap-2">
                    <FormControl><Switch checked={f.value} onCheckedChange={f.onChange} /></FormControl>
                    <FormLabel>{t('testMode')}</FormLabel>
                  </FormItem>
                )} />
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
