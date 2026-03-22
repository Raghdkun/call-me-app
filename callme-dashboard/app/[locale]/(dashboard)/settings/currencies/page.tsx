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
import { Plus, Trash2, Coins } from 'lucide-react';
import { toast } from 'sonner';

interface Currency {
  code: string;
  name: string;
  symbol: string;
  exchange_rate: number;
  is_default: boolean;
  is_active: boolean;
}

interface CurrencySettings {
  currencies: Currency[];
}

export default function CurrencySettingsPage() {
  const t = useTranslations('settings');
  const { data: settings, isLoading } = useSettings('currencies');
  const updateMutation = useUpdateSettings('currencies');

  const form = useForm<CurrencySettings>({
    defaultValues: { currencies: [] },
  });

  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'currencies' });

  useEffect(() => {
    if (settings?.currencies) form.reset({ currencies: settings.currencies });
  }, [settings, form]);

  const onSubmit = (data: CurrencySettings) => {
    updateMutation.mutate(data, {
      onSuccess: () => toast.success(t('saved')),
      onError: () => toast.error(t('saveFailed')),
    });
  };

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">{t('currencies')}</h1>
        <Button onClick={() => append({ code: '', name: '', symbol: '', exchange_rate: 1, is_default: false, is_active: true })}>
          <Plus className="mr-2 h-4 w-4" /> {t('addCurrency')}
        </Button>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {fields.length === 0 && (
            <Card>
              <CardContent className="flex flex-col items-center justify-center gap-2 py-12 text-muted-foreground">
                <Coins className="h-10 w-10" />
                {t('noCurrencies')}
              </CardContent>
            </Card>
          )}

          {fields.map((field, index) => (
            <Card key={field.id}>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>{form.watch(`currencies.${index}.code`) || t('newCurrency')}</CardTitle>
                  <CardDescription>{form.watch(`currencies.${index}.name`)}</CardDescription>
                </div>
                <div className="flex items-center gap-3">
                  <FormField control={form.control} name={`currencies.${index}.is_default`} render={({ field: f }) => (
                    <FormItem className="flex items-center gap-2">
                      <FormLabel className="text-xs">{t('default')}</FormLabel>
                      <FormControl><Switch checked={f.value} onCheckedChange={f.onChange} /></FormControl>
                    </FormItem>
                  )} />
                  <FormField control={form.control} name={`currencies.${index}.is_active`} render={({ field: f }) => (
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
              <CardContent>
                <div className="grid gap-4 md:grid-cols-4">
                  <FormField control={form.control} name={`currencies.${index}.code`} render={({ field: f }) => (
                    <FormItem><FormLabel>{t('currencyCode')}</FormLabel><FormControl><Input placeholder="USD" maxLength={3} {...f} onChange={e => f.onChange(e.target.value.toUpperCase())} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name={`currencies.${index}.name`} render={({ field: f }) => (
                    <FormItem><FormLabel>{t('currencyName')}</FormLabel><FormControl><Input placeholder="US Dollar" {...f} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name={`currencies.${index}.symbol`} render={({ field: f }) => (
                    <FormItem><FormLabel>{t('symbol')}</FormLabel><FormControl><Input placeholder="$" maxLength={5} {...f} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name={`currencies.${index}.exchange_rate`} render={({ field: f }) => (
                    <FormItem><FormLabel>{t('exchangeRate')}</FormLabel><FormControl><Input type="number" step="0.0001" {...f} onChange={e => f.onChange(parseFloat(e.target.value))} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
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
