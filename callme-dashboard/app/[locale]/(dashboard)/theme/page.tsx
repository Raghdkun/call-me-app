'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { PageSkeleton } from '@/components/common/loading-skeletons';
import { useSettings, useUpdateSettings } from '@/hooks/useSettings';
import { toast } from 'sonner';
import { Palette, Type, Layout, Eye } from 'lucide-react';

interface ThemeSettings {
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  background_color: string;
  text_color: string;
  font_heading: string;
  font_body: string;
  border_radius: string;
  header_style: string;
  footer_style: string;
  custom_css: string;
}

export default function ThemeEditorPage() {
  const t = useTranslations('settings');
  const { data: settings, isLoading } = useSettings('theme');
  const updateMutation = useUpdateSettings('theme');

  const form = useForm<ThemeSettings>({
    defaultValues: {
      primary_color: '#3b82f6', secondary_color: '#6366f1', accent_color: '#f59e0b',
      background_color: '#ffffff', text_color: '#111827', font_heading: 'Inter',
      font_body: 'Inter', border_radius: '0.5rem', header_style: 'default',
      footer_style: 'default', custom_css: '',
    },
  });

  const [previewColors, setPreviewColors] = useState({
    primary: '#3b82f6', secondary: '#6366f1', accent: '#f59e0b', bg: '#ffffff', text: '#111827',
  });

  useEffect(() => {
    if (settings) {
      form.reset(settings);
      setPreviewColors({
        primary: settings.primary_color, secondary: settings.secondary_color,
        accent: settings.accent_color, bg: settings.background_color, text: settings.text_color,
      });
    }
  }, [settings, form]);

  const watchColors = form.watch();
  useEffect(() => {
    setPreviewColors({
      primary: watchColors.primary_color, secondary: watchColors.secondary_color,
      accent: watchColors.accent_color, bg: watchColors.background_color, text: watchColors.text_color,
    });
  }, [watchColors.primary_color, watchColors.secondary_color, watchColors.accent_color, watchColors.background_color, watchColors.text_color]);

  const onSubmit = (data: ThemeSettings) => {
    updateMutation.mutate(data, {
      onSuccess: () => toast.success(t('saved')),
      onError: () => toast.error(t('saveFailed')),
    });
  };

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">{t('themeEditor')}</h1>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Tabs defaultValue="colors">
            <TabsList>
              <TabsTrigger value="colors"><Palette className="mr-2 h-4 w-4" />Colors</TabsTrigger>
              <TabsTrigger value="typography"><Type className="mr-2 h-4 w-4" />Typography</TabsTrigger>
              <TabsTrigger value="layout"><Layout className="mr-2 h-4 w-4" />Layout</TabsTrigger>
              <TabsTrigger value="preview"><Eye className="mr-2 h-4 w-4" />Preview</TabsTrigger>
            </TabsList>

            <TabsContent value="colors" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>{t('brandColors')}</CardTitle>
                  <CardDescription>{t('brandColorsDesc')}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-6 md:grid-cols-3">
                    {[
                      { name: 'primary_color' as const, label: 'Primary' },
                      { name: 'secondary_color' as const, label: 'Secondary' },
                      { name: 'accent_color' as const, label: 'Accent' },
                      { name: 'background_color' as const, label: 'Background' },
                      { name: 'text_color' as const, label: 'Text' },
                    ].map(({ name, label }) => (
                      <FormField key={name} control={form.control} name={name} render={({ field }) => (
                        <FormItem>
                          <FormLabel>{label}</FormLabel>
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <input type="color" value={field.value} onChange={field.onChange}
                                className="h-10 w-10 cursor-pointer rounded border" />
                            </div>
                            <FormControl><Input {...field} className="font-mono" /></FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )} />
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="typography" className="space-y-6">
              <Card>
                <CardHeader><CardTitle>{t('fonts')}</CardTitle></CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                  <FormField control={form.control} name="font_heading" render={({ field }) => (
                    <FormItem><FormLabel>Heading Font</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="font_body" render={({ field }) => (
                    <FormItem><FormLabel>Body Font</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="border_radius" render={({ field }) => (
                    <FormItem><FormLabel>Border Radius</FormLabel><FormControl><Input placeholder="0.5rem" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="layout" className="space-y-6">
              <Card>
                <CardHeader><CardTitle>{t('layoutOptions')}</CardTitle></CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                  <FormField control={form.control} name="header_style" render={({ field }) => (
                    <FormItem><FormLabel>Header Style</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="footer_style" render={({ field }) => (
                    <FormItem><FormLabel>Footer Style</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle>Custom CSS</CardTitle></CardHeader>
                <CardContent>
                  <FormField control={form.control} name="custom_css" render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <textarea {...field} rows={12} className="w-full rounded-md border bg-transparent px-3 py-2 font-mono text-sm" placeholder="/* Custom CSS overrides */" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="preview" className="space-y-6">
              <Card>
                <CardHeader><CardTitle>{t('livePreview')}</CardTitle></CardHeader>
                <CardContent>
                  <div className="rounded-lg border p-6" style={{ backgroundColor: previewColors.bg, color: previewColors.text }}>
                    <div className="mb-4 flex items-center gap-4 border-b pb-4">
                      <div className="h-8 w-8 rounded" style={{ backgroundColor: previewColors.primary }} />
                      <span className="font-bold text-lg">Store Name</span>
                      <div className="ml-auto flex gap-2">
                        <div className="h-4 w-16 rounded" style={{ backgroundColor: previewColors.secondary, opacity: 0.6 }} />
                        <div className="h-4 w-16 rounded" style={{ backgroundColor: previewColors.secondary, opacity: 0.6 }} />
                      </div>
                    </div>
                    <div className="grid gap-4 md:grid-cols-3">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="rounded-lg border p-4">
                          <div className="mb-2 h-24 rounded" style={{ backgroundColor: previewColors.primary, opacity: 0.1 }} />
                          <p className="font-medium">Product {i}</p>
                          <p className="text-sm opacity-60">$29.99</p>
                          <button className="mt-2 w-full rounded px-3 py-1.5 text-sm text-white" style={{ backgroundColor: previewColors.primary }}>
                            Add to Cart
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 flex items-center gap-2">
                      <Label className="text-xs">Color swatches:</Label>
                      <div className="h-6 w-6 rounded-full" style={{ backgroundColor: previewColors.primary }} title="Primary" />
                      <div className="h-6 w-6 rounded-full" style={{ backgroundColor: previewColors.secondary }} title="Secondary" />
                      <div className="h-6 w-6 rounded-full" style={{ backgroundColor: previewColors.accent }} title="Accent" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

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
