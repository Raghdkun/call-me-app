'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useForm, useFieldArray } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { PageSkeleton } from '@/components/common/loading-skeletons';
import { useSettings, useUpdateSettings } from '@/hooks/useSettings';
import { Plus, Trash2, Globe } from 'lucide-react';
import { toast } from 'sonner';

interface Language {
  code: string;
  name: string;
  native_name: string;
  direction: 'ltr' | 'rtl';
  is_default: boolean;
  is_active: boolean;
}

interface LocalizationSettings {
  default_locale: string;
  languages: Language[];
}

export default function LocalizationSettingsPage() {
  const t = useTranslations('settings');
  const { data: settings, isLoading } = useSettings('localization');
  const updateMutation = useUpdateSettings('localization');

  const form = useForm<LocalizationSettings>({
    defaultValues: { default_locale: 'en', languages: [] },
  });

  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'languages' });

  useEffect(() => {
    if (settings) form.reset(settings);
  }, [settings, form]);

  const onSubmit = (data: LocalizationSettings) => {
    updateMutation.mutate(data, {
      onSuccess: () => toast.success(t('saved')),
      onError: () => toast.error(t('saveFailed')),
    });
  };

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">{t('localization')}</h1>
        <Button onClick={() => append({ code: '', name: '', native_name: '', direction: 'ltr', is_default: false, is_active: true })}>
          <Plus className="mr-2 h-4 w-4" /> {t('addLanguage')}
        </Button>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t('defaultLocale')}</CardTitle>
              <CardDescription>{t('defaultLocaleDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <FormField control={form.control} name="default_locale" render={({ field }) => (
                <FormItem className="w-[200px]">
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </CardContent>
          </Card>

          {fields.length === 0 && (
            <Card>
              <CardContent className="flex flex-col items-center justify-center gap-2 py-12 text-muted-foreground">
                <Globe className="h-10 w-10" />
                {t('noLanguages')}
              </CardContent>
            </Card>
          )}

          {fields.map((field, index) => (
            <Card key={field.id}>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>{form.watch(`languages.${index}.name`) || t('newLanguage')}</CardTitle>
                  <CardDescription>{form.watch(`languages.${index}.native_name`)}</CardDescription>
                </div>
                <div className="flex items-center gap-3">
                  <FormField control={form.control} name={`languages.${index}.is_default`} render={({ field: f }) => (
                    <FormItem className="flex items-center gap-2">
                      <FormLabel className="text-xs">{t('default')}</FormLabel>
                      <FormControl><Switch checked={f.value} onCheckedChange={f.onChange} /></FormControl>
                    </FormItem>
                  )} />
                  <FormField control={form.control} name={`languages.${index}.is_active`} render={({ field: f }) => (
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
                  <FormField control={form.control} name={`languages.${index}.code`} render={({ field: f }) => (
                    <FormItem><FormLabel>{t('langCode')}</FormLabel><FormControl><Input placeholder="en" maxLength={5} {...f} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name={`languages.${index}.name`} render={({ field: f }) => (
                    <FormItem><FormLabel>{t('langName')}</FormLabel><FormControl><Input placeholder="English" {...f} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name={`languages.${index}.native_name`} render={({ field: f }) => (
                    <FormItem><FormLabel>{t('nativeName')}</FormLabel><FormControl><Input placeholder="English" {...f} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name={`languages.${index}.direction`} render={({ field: f }) => (
                    <FormItem>
                      <FormLabel>{t('direction')}</FormLabel>
                      <Select value={f.value} onValueChange={f.onChange}>
                        <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="ltr">LTR (Left to Right)</SelectItem>
                          <SelectItem value="rtl">RTL (Right to Left)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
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
