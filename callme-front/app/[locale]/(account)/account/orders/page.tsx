"use client";

import { useTranslations } from "next-intl";
import { useOrders } from "@/hooks/useOrders";
import { Link } from "@/i18n/routing";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { OrderCardSkeleton } from "@/components/ui/Skeleton";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { Package, Eye, ChevronRight } from "lucide-react";
import { orderStatusColor, formatDate } from "@/lib/utils";
import { useState } from "react";
import type { OrderStatus } from "@/types/order";

const statusVariantMap: Record<string, "default" | "secondary" | "success" | "warning" | "error"> = {
  pending: "warning",
  processing: "secondary",
  shipped: "default",
  delivered: "success",
  cancelled: "error",
  refunded: "error",
};

export default function OrdersPage() {
  const t = useTranslations("orders");
  const [page, setPage] = useState(1);
  const { data, isLoading } = useOrders({ page, per_page: 10 });

  const orders = data?.data || [];
  const meta = data?.meta;

  if (isLoading) {
    return (
      <div>
        <h1 className="mb-6 text-2xl font-bold text-foreground">{t("myOrders")}</h1>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <OrderCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-foreground">{t("myOrders")}</h1>

      {orders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-12 w-12" />}
          title={t("noOrders")}
          description={t("noOrdersDesc")}
          action={
            <Link href="/products">
              <Button>{t("shopNow")}</Button>
            </Link>
          }
        />
      ) : (
        <>
          <div className="space-y-4">
            {orders.map((order) => (
              <Link
                key={order.id}
                href={`/account/orders/${order.id}`}
                className="flex items-center justify-between rounded-lg border border-border bg-card p-4 transition-shadow hover:shadow-md"
              >
                <div className="flex-1">
                  <div className="mb-2 flex items-center gap-3">
                    <span className="font-semibold text-foreground">
                      #{order.order_number}
                    </span>
                    <Badge variant={statusVariantMap[order.status] || "default"}>
                      {t(`status.${order.status}`)}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <span>{formatDate(order.created_at)}</span>
                    <span>
                      {order.items?.length || 0} {t("items")}
                    </span>
                    <PriceDisplay price={order.total} className="font-medium text-foreground" />
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground rtl:rotate-180" />
              </Link>
            ))}
          </div>

          {meta && meta.last_page > 1 && (
            <div className="mt-6">
              <Pagination
                currentPage={meta.current_page}
                totalPages={meta.last_page}
                onPageChange={setPage}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
