'use client';

import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/lib/constants';
import { PageSkeleton } from '@/components/common/loading-skeletons';
import { Bell, Check, CheckCheck, ShoppingCart, Package, Users, MessageSquare, AlertTriangle, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { formatRelativeTime } from '@/lib/utils';

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  data?: Record<string, unknown>;
}

const TYPE_ICONS: Record<string, typeof Bell> = {
  order: ShoppingCart,
  product: Package,
  customer: Users,
  review: MessageSquare,
  alert: AlertTriangle,
};

export default function NotificationsPage() {
  const t = useTranslations('notifications');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => apiClient.get<{ data: Notification[] }>(ENDPOINTS.NOTIFICATIONS).then(r => r.data),
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => apiClient.put(`${ENDPOINTS.NOTIFICATIONS}/${id}/read`, {}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => apiClient.put(`${ENDPOINTS.NOTIFICATIONS}/read-all`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.success(t('allMarkedRead'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`${ENDPOINTS.NOTIFICATIONS}/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.success(t('deleted'));
    },
  });

  if (isLoading) return <PageSkeleton />;

  const notifications: Notification[] = data?.data ?? [];
  const unread = notifications.filter((n) => !n.is_read);
  const read = notifications.filter((n) => n.is_read);

  const renderNotification = (notification: Notification) => {
    const Icon = TYPE_ICONS[notification.type] || Bell;
    return (
      <div
        key={notification.id}
        className={`flex items-start gap-4 rounded-lg border p-4 transition-colors ${
          !notification.is_read ? 'border-primary/30 bg-primary/5' : ''
        }`}
      >
        <div className={`mt-0.5 rounded-full p-2 ${!notification.is_read ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
          <Icon className="h-4 w-4" />
        </div>
        <div className="flex-1 space-y-1">
          <div className="flex items-start justify-between">
            <p className={`text-sm ${!notification.is_read ? 'font-semibold' : 'font-medium'}`}>{notification.title}</p>
            <span className="text-xs text-muted-foreground whitespace-nowrap ml-4">{formatRelativeTime(notification.created_at)}</span>
          </div>
          <p className="text-sm text-muted-foreground">{notification.message}</p>
        </div>
        <div className="flex items-center gap-1">
          {!notification.is_read && (
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => markReadMutation.mutate(notification.id)} title={t('markRead')}>
              <Check className="h-4 w-4" />
            </Button>
          )}
          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteMutation.mutate(notification.id)} title={t('delete')}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight">{t('title')}</h1>
          {unread.length > 0 && <Badge variant="destructive">{unread.length} {t('unread')}</Badge>}
        </div>
        {unread.length > 0 && (
          <Button variant="outline" size="sm" onClick={() => markAllReadMutation.mutate()}>
            <CheckCheck className="mr-2 h-4 w-4" /> {t('markAllRead')}
          </Button>
        )}
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">{t('all')} ({notifications.length})</TabsTrigger>
          <TabsTrigger value="unread">{t('unread')} ({unread.length})</TabsTrigger>
          <TabsTrigger value="read">{t('read')} ({read.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <Card>
            <CardContent className="p-0">
              <ScrollArea className="h-[calc(100vh-280px)]">
                <div className="space-y-2 p-4">
                  {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                      <Bell className="mb-2 h-10 w-10" />
                      <p>{t('noNotifications')}</p>
                    </div>
                  ) : (
                    notifications.map(renderNotification)
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="unread">
          <Card>
            <CardContent className="p-0">
              <ScrollArea className="h-[calc(100vh-280px)]">
                <div className="space-y-2 p-4">
                  {unread.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                      <CheckCheck className="mb-2 h-10 w-10" />
                      <p>{t('allCaughtUp')}</p>
                    </div>
                  ) : (
                    unread.map(renderNotification)
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="read">
          <Card>
            <CardContent className="p-0">
              <ScrollArea className="h-[calc(100vh-280px)]">
                <div className="space-y-2 p-4">
                  {read.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                      <Bell className="mb-2 h-10 w-10" />
                      <p>{t('noReadNotifications')}</p>
                    </div>
                  ) : (
                    read.map(renderNotification)
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
