'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { couponSchema, type CouponData } from '@/lib/validators';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { couponApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function NewCouponPage() {
  const t = useTranslations('coupons');
  const router = useRouter();
  const queryClient = useQueryClient();

  const form = useForm<CouponData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(couponSchema) as any,
    defaultValues: {
      code: '',
      type: 'percentage',
      value: 0,
      is_active: true,
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: CouponData) => couponApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      toast.success(t('createSuccess'));
      router.push('/coupons');
    },
    onError: () => toast.error(t('createError')),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/coupons"><ArrowLeft className="mr-2 h-4 w-4" /> {t('back')}</Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">{t('addCoupon')}</h1>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit((data) => createMutation.mutate(data))} className="space-y-6 max-w-2xl">
          <Card>
            <CardHeader><CardTitle>{t('couponDetails')}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <FormField control={form.control} name="code" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('code')}</FormLabel>
                  <FormControl><Input placeholder="SUMMER2024" className="font-mono uppercase" {...field} onChange={(e) => field.onChange(e.target.value.toUpperCase())} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField control={form.control} name="type" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('type')}</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="percentage">{t('percentage')}</SelectItem>
                        <SelectItem value="fixed">{t('fixedAmount')}</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="value" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('value')}</FormLabel>
                    <FormControl><Input type="number" step="0.01" {...field} onChange={(e) => field.onChange(parseFloat(e.target.value))} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField control={form.control} name="min_order_amount" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('minOrder')}</FormLabel>
                    <FormControl><Input type="number" step="0.01" {...field} value={field.value ?? ''} onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)} /></FormControl>
                    <FormDescription>{t('minOrderHint')}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="max_uses" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('maxUses')}</FormLabel>
                    <FormControl><Input type="number" {...field} value={field.value ?? ''} onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)} /></FormControl>
                    <FormDescription>{t('maxUsesHint')}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField control={form.control} name="starts_at" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('startsAt')}</FormLabel>
                    <FormControl><Input type="datetime-local" {...field} value={field.value ?? ''} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="expires_at" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('expiresAt')}</FormLabel>
                    <FormControl><Input type="datetime-local" {...field} value={field.value ?? ''} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <FormField control={form.control} name="is_active" render={({ field }) => (
                <FormItem className="flex items-center gap-2">
                  <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                  <FormLabel className="!mt-0">{t('active')}</FormLabel>
                </FormItem>
              )} />
            </CardContent>
          </Card>

          <div className="flex justify-end gap-3">
            <Button variant="outline" type="button" onClick={() => router.back()}>{t('cancel')}</Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? t('creating') : t('createCoupon')}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
