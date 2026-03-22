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

interface TaxRate {
  name: string;
  rate: number;
  country: string;
  state: string;
  is_inclusive: boolean;
  is_active: boolean;
}

interface TaxSettings {
  tax_enabled: boolean;
  prices_include_tax: boolean;
  rates: TaxRate[];
}

export default function TaxSettingsPage() {
  const t = useTranslations('settings');
  const { data: settings, isLoading } = useSettings('tax');
  const updateMutation = useUpdateSettings('tax');

  const form = useForm<TaxSettings>({
    defaultValues: { tax_enabled: true, prices_include_tax: false, rates: [] },
  });

  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'rates' });

  useEffect(() => {
    if (settings) form.reset(settings);
  }, [settings, form]);

  const onSubmit = (data: TaxSettings) => {
    updateMutation.mutate(data, {
      onSuccess: () => toast.success(t('saved')),
      onError: () => toast.error(t('saveFailed')),
    });
  };

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">{t('tax')}</h1>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t('taxConfiguration')}</CardTitle>
              <CardDescription>{t('taxConfigDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField control={form.control} name="tax_enabled" render={({ field }) => (
                <FormItem className="flex items-center gap-2">
                  <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                  <FormLabel>{t('enableTax')}</FormLabel>
                </FormItem>
              )} />
              <FormField control={form.control} name="prices_include_tax" render={({ field }) => (
                <FormItem className="flex items-center gap-2">
                  <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                  <FormLabel>{t('pricesIncludeTax')}</FormLabel>
                </FormItem>
              )} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>{t('taxRates')}</CardTitle>
                <CardDescription>{t('taxRatesDesc')}</CardDescription>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={() => append({ name: '', rate: 0, country: '', state: '', is_inclusive: false, is_active: true })}>
                <Plus className="mr-2 h-4 w-4" /> {t('addRate')}
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {fields.length === 0 && (
                <p className="py-8 text-center text-muted-foreground">{t('noTaxRates')}</p>
              )}
              {fields.map((field, index) => (
                <div key={field.id} className="flex items-end gap-3 rounded-lg border p-4">
                  <FormField control={form.control} name={`rates.${index}.name`} render={({ field: f }) => (
                    <FormItem className="flex-1"><FormLabel>{t('taxName')}</FormLabel><FormControl><Input placeholder="e.g. VAT" {...f} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name={`rates.${index}.rate`} render={({ field: f }) => (
                    <FormItem className="w-24"><FormLabel>%</FormLabel><FormControl><Input type="number" step="0.01" {...f} onChange={e => f.onChange(parseFloat(e.target.value))} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name={`rates.${index}.country`} render={({ field: f }) => (
                    <FormItem className="w-28"><FormLabel>{t('country')}</FormLabel><FormControl><Input placeholder="US" {...f} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name={`rates.${index}.state`} render={({ field: f }) => (
                    <FormItem className="w-28"><FormLabel>{t('state')}</FormLabel><FormControl><Input placeholder="*" {...f} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name={`rates.${index}.is_active`} render={({ field: f }) => (
                    <FormItem className="flex items-center gap-1 pb-2">
                      <FormControl><Switch checked={f.value} onCheckedChange={f.onChange} /></FormControl>
                    </FormItem>
                  )} />
                  <Button variant="ghost" size="icon" type="button" onClick={() => remove(index)} className="mb-1">
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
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
