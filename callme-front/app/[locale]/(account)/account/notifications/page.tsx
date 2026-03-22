"use client";

import { useTranslations, useLocale } from "next-intl";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { notificationApi } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Badge } from "@/components/ui/Badge";
import {
  Bell,
  BellOff,
  Check,
  CheckCheck,
  Package,
  Tag,
  Info,
  Trash2,
} from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";
import type { Notification } from "@/types/theme";

const iconMap: Record<string, React.ReactNode> = {
  order: <Package className="h-5 w-5 text-primary" />,
  promotion: <Tag className="h-5 w-5 text-success" />,
  system: <Info className="h-5 w-5 text-warning" />,
  default: <Bell className="h-5 w-5 text-muted-foreground" />,
};

export default function NotificationsPage() {
  const t = useTranslations("notifications");
  const locale = useLocale();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => notificationApi.list(),
  });

  const notifications: Notification[] = data?.data || [];
  const unreadCount = notifications.filter((n) => !n.read_at).length;

  const markReadMutation = useMutation({
    mutationFn: (id: number) => notificationApi.markAsRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => notificationApi.markAllAsRead(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => notificationApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  if (isLoading) {
    return (
      <div>
        <h1 className="mb-6 text-2xl font-bold text-foreground">{t("notifications")}</h1>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-foreground">{t("notifications")}</h1>
          {unreadCount > 0 && (
            <Badge variant="error">{unreadCount}</Badge>
          )}
        </div>
        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => markAllReadMutation.mutate()}
            isLoading={markAllReadMutation.isPending}
          >
            <CheckCheck className="h-4 w-4" />
            {t("markAllRead")}
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={<BellOff className="h-12 w-12" />}
          title={t("noNotifications")}
          description={t("noNotificationsDesc")}
        />
      ) : (
        <div className="space-y-2">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`flex items-start gap-3 rounded-lg border p-4 transition-colors ${
                notification.read_at
                  ? "border-border bg-card"
                  : "border-primary/20 bg-primary/5"
              }`}
            >
              <div className="mt-0.5">
                {iconMap[notification.type] || iconMap.default}
              </div>

              <div className="flex-1 min-w-0">
                <p className={`text-sm ${notification.read_at ? "text-muted-foreground" : "font-medium text-foreground"}`}>
                  {notification.title}
                </p>
                {notification.body && (
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                    {notification.body}
                  </p>
                )}
                <p className="mt-1 text-xs text-muted-foreground">
                  {formatRelativeTime(notification.created_at, locale)}
                </p>
              </div>

              <div className="flex shrink-0 gap-1">
                {!notification.read_at && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => markReadMutation.mutate(notification.id)}
                    title={t("markRead")}
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  onClick={() => deleteMutation.mutate(notification.id)}
                  title={t("delete")}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
