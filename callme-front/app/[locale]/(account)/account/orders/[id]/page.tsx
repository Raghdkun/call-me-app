"use client";

import { use } from "react";
import { useTranslations } from "next-intl";
import { useOrder, useCancelOrder, useReorder } from "@/hooks/useOrders";
import { Link } from "@/i18n/routing";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  ArrowLeft,
  Package,
  Truck,
  CheckCircle,
  XCircle,
  Clock,
  MapPin,
  RefreshCw,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import Image from "next/image";

const statusVariantMap: Record<string, "default" | "secondary" | "success" | "warning" | "error"> = {
  pending: "warning",
  processing: "secondary",
  shipped: "default",
  delivered: "success",
  cancelled: "error",
  refunded: "error",
};

const statusIcons: Record<string, React.ReactNode> = {
  pending: <Clock className="h-5 w-5" />,
  processing: <Package className="h-5 w-5" />,
  shipped: <Truck className="h-5 w-5" />,
  delivered: <CheckCircle className="h-5 w-5" />,
  cancelled: <XCircle className="h-5 w-5" />,
};

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const t = useTranslations("orders");
  const { data, isLoading } = useOrder(id);
  const cancelOrder = useCancelOrder();
  const reorder = useReorder();

  const order = data?.data;

  const handleCancel = async () => {
    if (!order) return;
    try {
      await cancelOrder.mutateAsync(order.id.toString());
      toast.success(t("cancelSuccess"));
    } catch {
      toast.error(t("cancelError"));
    }
  };

  const handleReorder = async () => {
    if (!order) return;
    try {
      await reorder.mutateAsync(order.id.toString());
      toast.success(t("reorderSuccess"));
    } catch {
      toast.error(t("reorderError"));
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-60 w-full" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-12">
        <Package className="mx-auto h-12 w-12 text-muted-foreground" />
        <p className="mt-2 text-muted-foreground">{t("orderNotFound")}</p>
        <Link href="/account/orders">
          <Button variant="outline" className="mt-4">
            {t("backToOrders")}
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/account/orders">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {t("order")} #{order.order_number}
            </h1>
            <p className="text-sm text-muted-foreground">
              {formatDate(order.created_at)}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {order.status === "pending" && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleCancel}
              isLoading={cancelOrder.isPending}
            >
              <XCircle className="h-4 w-4" />
              {t("cancel")}
            </Button>
          )}
          {(order.status === "delivered" || order.status === "cancelled") && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleReorder}
              isLoading={reorder.isPending}
            >
              <RefreshCw className="h-4 w-4" />
              {t("reorder")}
            </Button>
          )}
        </div>
      </div>

      {/* Status & Timeline */}
      <div className="mb-6 rounded-lg border border-border bg-card p-4">
        <div className="flex items-center gap-3 mb-4">
          {statusIcons[order.status] || <Package className="h-5 w-5" />}
          <Badge variant={statusVariantMap[order.status] || "default"} className="text-sm">
            {t(`status.${order.status}`)}
          </Badge>
        </div>

        {order.timeline && order.timeline.length > 0 && (
          <div className="relative ml-2 border-l-2 border-border pl-6 space-y-4">
            {order.timeline.map((event, idx) => (
              <div key={idx} className="relative">
                <div className="absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2 border-primary bg-background" />
                <p className="text-sm font-medium text-foreground">{event.status}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(event.timestamp)}
                </p>
                {event.note && (
                  <p className="text-xs text-muted-foreground mt-1">{event.note}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Order Items */}
      <div className="mb-6 rounded-lg border border-border bg-card p-4">
        <h2 className="mb-4 text-lg font-semibold text-foreground">{t("items")}</h2>
        <div className="divide-y divide-border">
          {order.items?.map((item) => (
            <div key={item.id} className="flex gap-4 py-3">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md bg-muted">
                {item.image_url && (
                  <Image
                    src={item.image_url}
                    alt={item.product_name}
                    fill
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex-1">
                <p className="font-medium text-foreground">{item.product_name}</p>
                {item.variant_name && (
                  <p className="text-xs text-muted-foreground">{item.variant_name}</p>
                )}
                <p className="text-sm text-muted-foreground">
                  {t("qty")}: {item.quantity}
                </p>
              </div>
              <PriceDisplay price={item.total} className="font-medium" />
            </div>
          ))}
        </div>
      </div>

      {/* Addresses & Summary */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Shipping Address */}
        {order.shipping_address && (
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="mb-3 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <h3 className="font-semibold text-foreground">{t("shippingAddress")}</h3>
            </div>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>{order.shipping_address.name}</p>
              <p>{order.shipping_address.street}</p>
              {order.shipping_address.area && (
                <p>{order.shipping_address.area}</p>
              )}
              <p>
                {order.shipping_address.city}
              </p>
              <p>{order.shipping_address.phone}</p>
            </div>
          </div>
        )}

        {/* Order Summary */}
        <div className="rounded-lg border border-border bg-card p-4">
          <h3 className="mb-3 font-semibold text-foreground">{t("orderSummary")}</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t("subtotal")}</span>
              <PriceDisplay price={order.subtotal} />
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-success">
                <span>{t("discount")}</span>
                <span>-<PriceDisplay price={order.discount} /></span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t("shipping")}</span>
              <PriceDisplay price={order.shipping_cost} />
            </div>
            {order.tax > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("tax")}</span>
                <PriceDisplay price={order.tax} />
              </div>
            )}
            <div className="flex justify-between border-t border-border pt-2 font-semibold">
              <span className="text-foreground">{t("total")}</span>
              <PriceDisplay price={order.total} className="text-primary" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
