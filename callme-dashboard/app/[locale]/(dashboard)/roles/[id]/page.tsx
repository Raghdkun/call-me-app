'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { PageSkeleton } from '@/components/common/loading-skeletons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { roleApi } from '@/lib/api';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

const PERMISSION_GROUPS = {
  products: ['products.view', 'products.create', 'products.update', 'products.delete'],
  orders: ['orders.view', 'orders.update', 'orders.cancel', 'orders.refund'],
  customers: ['customers.view', 'customers.create', 'customers.update', 'customers.delete'],
  inventory: ['inventory.view', 'inventory.update'],
  coupons: ['coupons.view', 'coupons.create', 'coupons.update', 'coupons.delete'],
  reviews: ['reviews.view', 'reviews.moderate'],
  cms: ['cms.view', 'cms.create', 'cms.update', 'cms.delete'],
  users: ['users.view', 'users.create', 'users.update', 'users.delete'],
  roles: ['roles.view', 'roles.create', 'roles.update', 'roles.delete'],
  settings: ['settings.view', 'settings.update'],
  reports: ['reports.view', 'reports.export'],
};

interface RoleFormData {
  name: string;
  description: string;
  permissions: string[];
}

export default function EditRolePage() {
  const t = useTranslations('roles');
  const router = useRouter();
  const params = useParams();
  const queryClient = useQueryClient();
  const roleId = params.id === 'new' ? null : Number(params.id);

  const { data: role, isLoading } = useQuery({
    queryKey: ['role', roleId],
    queryFn: () => roleApi.getById(roleId!).then((r) => r.data),
    enabled: !!roleId,
  });

  const form = useForm<RoleFormData>({
    defaultValues: { name: '', description: '', permissions: [] },
  });

  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  useEffect(() => {
    if (role) {
      form.reset({ name: role.name, description: role.description || '' });
      setSelectedPermissions((role.permissions || []).map(p => p.name));
    }
  }, [role, form]);

  const saveMutation = useMutation({
    mutationFn: (data: RoleFormData) => {
      const payload = { ...data } as Record<string, unknown>;
      return roleId ? roleApi.update(roleId, payload) : roleApi.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      toast.success(roleId ? t('updateSuccess') : t('createSuccess'));
      router.push('/roles');
    },
    onError: () => toast.error('Failed to save role'),
  });

  const togglePermission = (perm: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const toggleGroup = (perms: string[]) => {
    const allSelected = perms.every((p) => selectedPermissions.includes(p));
    if (allSelected) {
      setSelectedPermissions((prev) => prev.filter((p) => !perms.includes(p)));
    } else {
      setSelectedPermissions((prev) => [...new Set([...prev, ...perms])]);
    }
  };

  const handleSubmit = (data: RoleFormData) => {
    saveMutation.mutate({ ...data, permissions: selectedPermissions });
  };

  if (roleId && isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/roles"><ArrowLeft className="mr-2 h-4 w-4" /> {t('back')}</Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">{roleId ? t('editRole') : t('addRole')}</h1>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          <Card>
            <CardHeader><CardTitle>{t('roleDetails')}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>{t('name')}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem><FormLabel>{t('description')}</FormLabel><FormControl><Textarea rows={3} {...field} /></FormControl><FormMessage /></FormItem>
              )} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>{t('permissions')}</CardTitle></CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {Object.entries(PERMISSION_GROUPS).map(([group, perms]) => (
                  <div key={group} className="space-y-3 rounded-lg border p-4">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        checked={perms.every((p) => selectedPermissions.includes(p))}
                        onCheckedChange={() => toggleGroup(perms)}
                      />
                      <span className="font-medium capitalize">{group}</span>
                    </div>
                    <div className="space-y-2 pl-6">
                      {perms.map((perm) => (
                        <div key={perm} className="flex items-center gap-2">
                          <Checkbox
                            checked={selectedPermissions.includes(perm)}
                            onCheckedChange={() => togglePermission(perm)}
                          />
                          <span className="text-sm text-muted-foreground">{perm.split('.')[1]}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-3">
            <Button variant="outline" type="button" onClick={() => router.back()}>{t('cancel')}</Button>
            <Button type="submit" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? t('saving') : roleId ? t('saveChanges') : t('createRole')}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
