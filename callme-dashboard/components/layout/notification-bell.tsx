'use client';

import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useNotificationStore } from '@/stores/notificationStore';
import { useAdminNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from '@/hooks/useSettings';
import { formatRelativeTime } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

export function NotificationBell() {
  const { unreadCount } = useNotificationStore();
  const { data: notifications } = useAdminNotifications();
  const { mutate: markRead } = useMarkNotificationRead();
  const { mutate: markAllRead } = useMarkAllNotificationsRead();
  const t = useTranslations('layout');

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-9 w-9">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <Badge variant="destructive" className="absolute -right-1 -top-1 h-5 w-5 rounded-full p-0 text-[10px] flex items-center justify-center">
              {unreadCount > 99 ? '99+' : unreadCount}
            </Badge>
          )}
          <span className="sr-only">{t('notifications')}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h4 className="text-sm font-semibold">{t('notifications')}</h4>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" className="h-auto p-0 text-xs text-muted-foreground" onClick={() => markAllRead()}>
              {t('markAllRead')}
            </Button>
          )}
        </div>
        <ScrollArea className="h-[300px]">
          {notifications?.data && notifications.data.length > 0 ? (
            <div className="divide-y">
              {notifications.data.slice(0, 10).map((notification) => (
                <div
                  key={notification.id}
                  className={`flex items-start gap-3 px-4 py-3 text-sm hover:bg-muted/50 cursor-pointer transition-colors ${
                    !notification.read_at ? 'bg-primary/5' : ''
                  }`}
                  onClick={() => !notification.read_at && markRead(notification.id)}
                >
                  <div className="flex-1 space-y-1">
                    <p className="font-medium leading-none">{notification.title}</p>
                    <p className="text-xs text-muted-foreground line-clamp-2">{notification.message}</p>
                    <p className="text-xs text-muted-foreground">{formatRelativeTime(notification.created_at)}</p>
                  </div>
                  {!notification.read_at && <div className="mt-1 h-2 w-2 rounded-full bg-primary shrink-0" />}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-sm text-muted-foreground">{t('noNotifications')}</div>
          )}
        </ScrollArea>
        <div className="border-t p-2">
          <Button variant="ghost" size="sm" className="w-full text-xs" asChild>
            <Link href="/notifications">{t('viewAllNotifications')}</Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
