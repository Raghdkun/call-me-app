'use client';

import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { useCustomer, useCustomerOrders } from '@/hooks/useCustomers';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatusBadge } from '@/components/common/status-badge';
import { PageSkeleton } from '@/components/common/loading-skeletons';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils';
import { ArrowLeft, Mail, Phone, MapPin, ShoppingCart, DollarSign, Calendar } from 'lucide-react';
import Link from 'next/link';

export default function CustomerDetailPage() {
  const t = useTranslations('customers');
  const params = useParams();
  const customerId = Number(params.id);

  const { data: customer, isLoading } = useCustomer(customerId);
  const { data: ordersData } = useCustomerOrders(customerId, { page: 1, per_page: 10 });

  if (isLoading) return <PageSkeleton />;
  if (!customer) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/customers"><ArrowLeft className="mr-2 h-4 w-4" /> {t('back')}</Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{customer.name}</h1>
          <p className="text-muted-foreground">{t('customerDetails')}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile Card */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center">
              <Avatar className="h-20 w-20">
                <AvatarImage src={customer.avatar_url ?? undefined} />
                <AvatarFallback className="text-2xl">{customer.name.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
              <h3 className="mt-4 text-xl font-semibold">{customer.name}</h3>
              <Badge variant={customer.total_orders > 0 ? 'success' : 'secondary'} className="mt-2">
                {customer.total_orders > 0 ? t('active') : t('blocked')}
              </Badge>
            </div>
            <Separator className="my-4" />
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{customer.email}</span>
              </div>
              {customer.phone && (
                <div className="flex items-center gap-3 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{customer.phone}</span>
                </div>
              )}
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>Joined {formatDate(customer.created_at)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats + Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Stats */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-blue-100 p-2 dark:bg-blue-900/30">
                    <ShoppingCart className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t('totalOrders')}</p>
                    <p className="text-2xl font-bold">{customer.total_orders || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-green-100 p-2 dark:bg-green-900/30">
                    <DollarSign className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t('totalSpent')}</p>
                    <p className="text-2xl font-bold">{formatCurrency(customer.total_spent || 0)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-purple-100 p-2 dark:bg-purple-900/30">
                    <DollarSign className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t('avgOrderValue')}</p>
                    <p className="text-2xl font-bold">
                      {formatCurrency(customer.average_order_value || 0)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="orders">
            <TabsList>
              <TabsTrigger value="orders">{t('orders')}</TabsTrigger>
              <TabsTrigger value="addresses">{t('addresses')}</TabsTrigger>
            </TabsList>

            <TabsContent value="orders">
              <Card>
                <CardHeader>
                  <CardTitle>{t('recentOrders')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {ordersData?.data?.map((order) => (
                      <div key={order.id} className="flex items-center justify-between rounded-lg border p-4">
                        <div>
                          <Link href={`/orders/${order.id}`} className="font-medium text-primary hover:underline">
                            #{order.order_number}
                          </Link>
                          <p className="text-xs text-muted-foreground">{formatDateTime(order.created_at)}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <StatusBadge status={order.status} type="order" />
                          <p className="font-medium">{formatCurrency(order.total)}</p>
                        </div>
                      </div>
                    )) || (
                      <p className="text-sm text-muted-foreground">{t('noOrders')}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="addresses">
              <Card>
                <CardHeader>
                  <CardTitle>{t('savedAddresses')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {customer.addresses?.map((addr, i) => (
                      <div key={i} className="rounded-lg border p-4 space-y-1">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <p className="font-medium">{addr.name || `Address ${i + 1}`}</p>
                          {addr.is_default && <Badge variant="secondary">Default</Badge>}
                        </div>
                        <p className="text-sm text-muted-foreground">{addr.address_line_1}</p>
                        {addr.address_line_2 && (
                          <p className="text-sm text-muted-foreground">{addr.address_line_2}</p>
                        )}
                        <p className="text-sm text-muted-foreground">
                          {addr.city}, {addr.state} {addr.postal_code}
                        </p>
                        <p className="text-sm text-muted-foreground">{addr.country}</p>
                      </div>
                    )) || (
                      <p className="text-sm text-muted-foreground">{t('noAddresses')}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
