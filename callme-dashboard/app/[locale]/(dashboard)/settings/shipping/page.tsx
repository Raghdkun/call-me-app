'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useForm, useFieldArray } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { PageSkeleton } from '@/components/common/loading-skeletons';
import { useSettings, useUpdateSettings } from '@/hooks/useSettings';
import { Plus, Trash2, Truck } from 'lucide-react';
import { toast } from 'sonner';

interface ShippingMethod {
  name: string;
  code: string;
  description: string;
  base_cost: number;
  free_above: number;
  estimated_days: string;
  is_active: boolean;
}

interface ShippingSettings {
  methods: ShippingMethod[];
}

export default function ShippingSettingsPage() {
  const t = useTranslations('settings');
  const { data: settings, isLoading } = useSettings('shipping');
  const updateMutation = useUpdateSettings('shipping');

  const form = useForm<ShippingSettings>({
    defaultValues: { methods: [] },
  });

  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'methods' });

  useEffect(() => {
    if (settings?.methods) form.reset({ methods: settings.methods });
  }, [settings, form]);

  const onSubmit = (data: ShippingSettings) => {
    updateMutation.mutate(data, {
      onSuccess: () => toast.success(t('saved')),
      onError: () => toast.error(t('saveFailed')),
    });
  };

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">{t('shipping')}</h1>
        <Button onClick={() => append({ name: '', code: '', description: '', base_cost: 0, free_above: 0, estimated_days: '', is_active: true })}>
          <Plus className="mr-2 h-4 w-4" /> {t('addMethod')}
        </Button>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {fields.length === 0 && (
            <Card>
              <CardContent className="flex flex-col items-center justify-center gap-2 py-12 text-muted-foreground">
                <Truck className="h-10 w-10" />
                {t('noShippingMethods')}
              </CardContent>
            </Card>
          )}

          {fields.map((field, index) => (
            <Card key={field.id}>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>{form.watch(`methods.${index}.name`) || t('newMethod')}</CardTitle>
                  <CardDescription>{form.watch(`methods.${index}.code`)}</CardDescription>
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
                    <FormItem><FormLabel>{t('methodName')}</FormLabel><FormControl><Input placeholder="e.g. Standard Shipping" {...f} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name={`methods.${index}.code`} render={({ field: f }) => (
                    <FormItem><FormLabel>{t('code')}</FormLabel><FormControl><Input placeholder="e.g. standard" {...f} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name={`methods.${index}.base_cost`} render={({ field: f }) => (
                    <FormItem><FormLabel>{t('baseCost')}</FormLabel><FormControl><Input type="number" step="0.01" {...f} onChange={e => f.onChange(parseFloat(e.target.value))} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name={`methods.${index}.free_above`} render={({ field: f }) => (
                    <FormItem><FormLabel>{t('freeAbove')}</FormLabel><FormControl><Input type="number" step="0.01" placeholder="0 = never free" {...f} onChange={e => f.onChange(parseFloat(e.target.value))} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name={`methods.${index}.estimated_days`} render={({ field: f }) => (
                    <FormItem><FormLabel>{t('estimatedDays')}</FormLabel><FormControl><Input placeholder="e.g. 3-5 business days" {...f} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <FormField control={form.control} name={`methods.${index}.description`} render={({ field: f }) => (
                  <FormItem><FormLabel>{t('description')}</FormLabel><FormControl><Textarea rows={2} {...f} /></FormControl><FormMessage /></FormItem>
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
