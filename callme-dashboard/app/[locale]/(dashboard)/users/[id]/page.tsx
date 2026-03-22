'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { userSchema, type UserFormData } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { PageSkeleton } from '@/components/common/loading-skeletons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi, roleApi } from '@/lib/api';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

export default function EditUserPage() {
  const t = useTranslations('users');
  const router = useRouter();
  const params = useParams();
  const queryClient = useQueryClient();
  const userId = params.id === 'new' ? null : Number(params.id);

  const { data: user, isLoading } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => userApi.getById(userId!).then((r) => r.data),
    enabled: !!userId,
  });

  const { data: rolesData } = useQuery({
    queryKey: ['roles'],
    queryFn: () => roleApi.list({ per_page: 100 }),
  });

  const form = useForm<UserFormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(userSchema) as any,
    defaultValues: { name: '', email: '', password: '', is_active: true },
  });

  useEffect(() => {
    if (user) {
      form.reset({
        name: user.name,
        email: user.email,
        role_id: user.role?.id || undefined,
      });
    }
  }, [user, form]);

  const saveMutation = useMutation({
    mutationFn: (data: UserFormData) => {
      const payload = { ...data } as Record<string, unknown>;
      return userId ? userApi.update(userId, payload) : userApi.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success(userId ? t('updateSuccess') : t('createSuccess'));
      router.push('/users');
    },
    onError: () => toast.error(userId ? t('updateError') : t('createError')),
  });

  if (userId && isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/users"><ArrowLeft className="mr-2 h-4 w-4" /> {t('back')}</Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">{userId ? t('editUser') : t('addUser')}</h1>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit((data) => saveMutation.mutate(data))} className="space-y-6 max-w-2xl">
          <Card>
            <CardHeader><CardTitle>{t('userDetails')}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>{t('name')}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem><FormLabel>{t('email')}</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              {!userId && (
                <FormField control={form.control} name="password" render={({ field }) => (
                  <FormItem><FormLabel>{t('password')}</FormLabel><FormControl><Input type="password" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              )}
              <FormField control={form.control} name="role_id" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('role')}</FormLabel>
                  <Select onValueChange={(val) => field.onChange(Number(val))} value={field.value?.toString()}>
                    <FormControl><SelectTrigger><SelectValue placeholder={t('selectRole')} /></SelectTrigger></FormControl>
                    <SelectContent>
                      {rolesData?.data?.map((role: { id: number; name: string }) => (
                        <SelectItem key={role.id} value={role.id.toString()}>{role.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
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
            <Button type="submit" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? t('saving') : userId ? t('saveChanges') : t('createUser')}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
