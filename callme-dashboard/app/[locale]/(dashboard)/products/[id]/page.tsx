'use client';

import { useTranslations } from 'next-intl';
import { useRouter, useParams } from 'next/navigation';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { productSchema, type ProductFormData } from '@/lib/validators';
import { useProduct, useUpdateProduct } from '@/hooks/useProducts';
import { useCategories, useBrands } from '@/hooks/useProducts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileUploader } from '@/components/common/file-uploader';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { PageSkeleton } from '@/components/common/loading-skeletons';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function EditProductPage() {
  const t = useTranslations('products');
  const router = useRouter();
  const params = useParams();
  const productId = Number(params.id);

  const { data: product, isLoading } = useProduct(productId);
  const updateProduct = useUpdateProduct();
  const { data: categoriesData } = useCategories({ per_page: 100 });
  const { data: brandsData } = useBrands({ per_page: 100 });

  const form = useForm<ProductFormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(productSchema) as any,
    defaultValues: {
      name: '',
      slug: '',
      description: '',
      short_description: '',
      sku: '',
      price: 0,
      stock_quantity: 0,
      low_stock_threshold: 5,
      status: 'draft' as const,
      is_featured: false,
      is_taxable: true,
      track_inventory: true,
      meta_title: '',
      meta_description: '',
    },
  });

  useEffect(() => {
    if (product) {
      form.reset({
        name: product.name,
        slug: product.slug,
        description: product.description || '',
        short_description: product.short_description || '',
        sku: product.sku || '',
        price: product.price,
        compare_at_price: product.compare_at_price || undefined,
        cost_price: product.cost_price || undefined,
        stock_quantity: product.stock_quantity,
        low_stock_threshold: product.low_stock_threshold || 5,
        category_id: product.category_id || undefined,
        brand_id: product.brand_id || undefined,
        status: product.status,
        is_featured: product.is_featured,
        is_taxable: product.is_taxable,
        track_inventory: product.track_inventory,
        weight: product.weight || undefined,
        meta_title: product.meta_title || '',
        meta_description: product.meta_description || '',
      });
    }
  }, [product, form]);

  const onSubmit = async (data: ProductFormData) => {
    try {
      await updateProduct.mutateAsync({ id: productId, data });
      toast.success(t('updateSuccess'));
      router.push('/products');
    } catch {
      toast.error(t('updateError'));
    }
  };

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/products">
            <ArrowLeft className="mr-2 h-4 w-4" /> {t('back')}
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('editProduct')}</h1>
          <p className="text-muted-foreground">{product?.name}</p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Tabs defaultValue="general">
            <TabsList>
              <TabsTrigger value="general">{t('general')}</TabsTrigger>
              <TabsTrigger value="pricing">{t('pricing')}</TabsTrigger>
              <TabsTrigger value="inventory">{t('inventory')}</TabsTrigger>
              <TabsTrigger value="media">{t('media')}</TabsTrigger>
              <TabsTrigger value="seo">{t('seo')}</TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="space-y-4">
              <Card>
                <CardHeader><CardTitle>{t('basicInfo')}</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('name')}</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="slug" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('slug')}</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <div className="grid gap-4 md:grid-cols-2">
                    <FormField control={form.control} name="category_id" render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('category')}</FormLabel>
                        <Select onValueChange={(val) => field.onChange(Number(val))} value={field.value?.toString()}>
                          <FormControl><SelectTrigger><SelectValue placeholder={t('selectCategory')} /></SelectTrigger></FormControl>
                          <SelectContent>
                            {categoriesData?.data?.map((cat) => (
                              <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="brand_id" render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('brand')}</FormLabel>
                        <Select onValueChange={(val) => field.onChange(Number(val))} value={field.value?.toString()}>
                          <FormControl><SelectTrigger><SelectValue placeholder={t('selectBrand')} /></SelectTrigger></FormControl>
                          <SelectContent>
                            {brandsData?.data?.map((brand) => (
                              <SelectItem key={brand.id} value={brand.id.toString()}>{brand.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <FormField control={form.control} name="description" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('description')}</FormLabel>
                      <FormControl><Textarea rows={6} {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="short_description" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('shortDescription')}</FormLabel>
                      <FormControl><Textarea rows={3} {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <div className="flex gap-6">
                    <FormField control={form.control} name="is_featured" render={({ field }) => (
                      <FormItem className="flex items-center gap-2">
                        <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                        <FormLabel className="!mt-0">{t('featured')}</FormLabel>
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="is_taxable" render={({ field }) => (
                      <FormItem className="flex items-center gap-2">
                        <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                        <FormLabel className="!mt-0">{t('taxable')}</FormLabel>
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="track_inventory" render={({ field }) => (
                      <FormItem className="flex items-center gap-2">
                        <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                        <FormLabel className="!mt-0">{t('trackInventory')}</FormLabel>
                      </FormItem>
                    )} />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="pricing" className="space-y-4">
              <Card>
                <CardHeader><CardTitle>{t('pricing')}</CardTitle></CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-3">
                  <FormField control={form.control} name="price" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('price')}</FormLabel>
                      <FormControl><Input type="number" step="0.01" {...field} onChange={(e) => field.onChange(parseFloat(e.target.value))} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="compare_at_price" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('compareAtPrice')}</FormLabel>
                      <FormControl><Input type="number" step="0.01" {...field} value={field.value ?? ''} onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="cost_price" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('costPrice')}</FormLabel>
                      <FormControl><Input type="number" step="0.01" {...field} value={field.value ?? ''} onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="inventory" className="space-y-4">
              <Card>
                <CardHeader><CardTitle>{t('inventory')}</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-3">
                    <FormField control={form.control} name="sku" render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('sku')}</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="stock_quantity" render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('stock')}</FormLabel>
                        <FormControl><Input type="number" {...field} onChange={(e) => field.onChange(parseInt(e.target.value))} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="low_stock_threshold" render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('lowStockThreshold')}</FormLabel>
                        <FormControl><Input type="number" {...field} onChange={(e) => field.onChange(parseInt(e.target.value))} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <FormField control={form.control} name="weight" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('weight')} (kg)</FormLabel>
                      <FormControl><Input type="number" step="0.01" className="max-w-[200px]" {...field} value={field.value ?? ''} onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="media" className="space-y-4">
              <Card>
                <CardHeader><CardTitle>{t('media')}</CardTitle></CardHeader>
                <CardContent>
                  <FileUploader
                    accept={{ 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] }}
                    maxFiles={10}
                    maxSize={5 * 1024 * 1024}
                    onFilesChange={() => {}}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="seo" className="space-y-4">
              <Card>
                <CardHeader><CardTitle>{t('seo')}</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <FormField control={form.control} name="meta_title" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('metaTitle')}</FormLabel>
                      <FormControl><Input {...field} value={field.value ?? ''} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="meta_description" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('metaDescription')}</FormLabel>
                      <FormControl><Textarea rows={3} {...field} value={field.value ?? ''} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-3">
            <Button variant="outline" type="button" onClick={() => router.back()}>
              {t('cancel')}
            </Button>
            <Button type="submit" disabled={updateProduct.isPending}>
              {updateProduct.isPending ? t('saving') : t('saveChanges')}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
