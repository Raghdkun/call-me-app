"use client";

import { useTranslations, useLocale } from "next-intl";
import { useCart } from "@/hooks/useCart";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { QuantitySelector } from "@/components/ui/QuantitySelector";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Trash2, ShoppingCart, Tag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { cartApi } from "@/lib/api/cart";
import { toast } from "sonner";

export default function CartPage() {
  const t = useTranslations("cart");
  const locale = useLocale();
  const { items, subtotal, updateQuantity, removeItem, clearCart } = useCart();
  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    try {
      await cartApi.applyCoupon(couponCode);
      toast.success(t("couponApplied"));
    } catch {
      toast.error(t("couponError"));
    } finally {
      setCouponLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-6">
        <Breadcrumbs items={[{ label: t("title") }]} className="mb-6" />
        <EmptyState
          icon={<ShoppingCart className="h-16 w-16" />}
          title={t("empty")}
          description={t("emptyDescription")}
          actionLabel={t("continueShopping")}
          onAction={() => (window.location.href = `/${locale}/products`)}
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <Breadcrumbs items={[{ label: t("title") }]} className="mb-6" />
      <h1 className="mb-8 text-2xl font-bold text-foreground">{t("title")}</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Cart items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => {
            const key = `${item.product_id}-${item.variant_id || 0}`;
            return (
              <div
                key={key}
                className="flex gap-4 rounded-xl border border-border p-4"
              >
                {item.image_url && (
                  <Image
                    src={item.image_url}
                    alt={item.product_name}
                    width={96}
                    height={96}
                    className="rounded-lg object-cover flex-shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-medium text-foreground">{item.product_name}</h3>
                      {item.variant_name && (
                        <p className="text-sm text-muted">{item.variant_name}</p>
                      )}
                    </div>
                    <button
                      onClick={() =>
                        removeItem.mutate({
                          productId: item.product_id,
                          variantId: item.variant_id ?? undefined,
                        })
                      }
                      className="p-1 text-muted hover:text-error transition-colors"
                      aria-label={t("remove")}
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <QuantitySelector
                      quantity={item.quantity}
                      onChange={(qty) =>
                        updateQuantity.mutate({
                          productId: item.product_id,
                          variantId: item.variant_id ?? undefined,
                          quantity: qty,
                        })
                      }
                    />
                    <PriceDisplay price={item.price * item.quantity} />
                  </div>
                </div>
              </div>
            );
          })}

          <Button variant="ghost" size="sm" onClick={() => clearCart.mutate()}>
            <Trash2 className="h-4 w-4" />
            {t("clearCart")}
          </Button>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-xl border border-border p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              {t("orderSummary")}
            </h2>

            {/* Coupon */}
            <div className="mb-4">
              <div className="flex gap-2">
                <Input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder={t("couponPlaceholder")}
                  leftIcon={<Tag className="h-4 w-4" />}
                />
                <Button
                  variant="outline"
                  onClick={handleApplyCoupon}
                  isLoading={couponLoading}
                  className="flex-shrink-0"
                >
                  {t("apply")}
                </Button>
              </div>
            </div>

            <div className="space-y-3 border-t border-border pt-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted">{t("subtotal")}</span>
                <PriceDisplay price={subtotal()} size="sm" />
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted">{t("shipping")}</span>
                <span className="text-sm text-muted">{t("calculatedAtCheckout")}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-semibold">
                <span>{t("total")}</span>
                <PriceDisplay price={subtotal()} />
              </div>
            </div>

            <Link href={`/${locale}/checkout`}>
              <Button fullWidth className="mt-4" size="lg">
                {t("proceedToCheckout")}
              </Button>
            </Link>

            <Link
              href={`/${locale}/products`}
              className="mt-3 block text-center text-sm text-primary hover:underline"
            >
              {t("continueShopping")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
