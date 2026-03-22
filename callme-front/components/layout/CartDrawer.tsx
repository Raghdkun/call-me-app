"use client";

import { useTranslations, useLocale } from "next-intl";
import { useCart } from "@/hooks/useCart";
import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { QuantitySelector } from "@/components/ui/QuantitySelector";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { EmptyState } from "@/components/ui/EmptyState";
import { Trash2, ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export function CartDrawer() {
  const t = useTranslations("cart");
  const locale = useLocale();
  const {
    items,
    itemCount,
    subtotal,
    isCartDrawerOpen,
    toggleCartDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  return (
    <Drawer
      isOpen={isCartDrawerOpen}
      onClose={toggleCartDrawer}
      title={`${t("title")} (${itemCount})`}
    >
      {items.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart className="h-16 w-16" />}
          title={t("empty")}
          description={t("emptyDescription")}
          actionLabel={t("continueShopping")}
          onAction={toggleCartDrawer}
        />
      ) : (
        <div className="flex h-full flex-col">
          {/* Items */}
          <div className="flex-1 overflow-y-auto -mx-4 px-4 space-y-3">
            {items.map((item) => {
              const key = `${item.product_id}-${item.variant_id || 0}`;
              return (
                <div
                  key={key}
                  className="flex gap-3 rounded-lg border border-border p-3"
                >
                  {item.image_url && (
                    <Image
                      src={item.image_url}
                      alt={item.product_name}
                      width={64}
                      height={64}
                      className="rounded-md object-cover flex-shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.product_name}</p>
                    {item.variant_name && (
                      <p className="text-xs text-muted">{item.variant_name}</p>
                    )}
                    <PriceDisplay price={item.price} size="sm" />
                    <div className="mt-2 flex items-center justify-between">
                      <QuantitySelector
                        quantity={item.quantity}
                        size="sm"
                        onChange={(qty) =>
                          updateQuantity.mutate({
                            productId: item.product_id,
                            variantId: item.variant_id ?? undefined,
                            quantity: qty,
                          })
                        }
                      />
                      <button
                        onClick={() =>
                          removeItem.mutate({
                            productId: item.product_id,
                            variantId: item.variant_id ?? undefined,
                          })
                        }
                        className="p-1.5 text-muted hover:text-error transition-colors"
                        aria-label={t("remove")}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div className="border-t border-border pt-4 mt-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">{t("subtotal")}</span>
              <span className="font-semibold">
                <PriceDisplay price={subtotal()} />
              </span>
            </div>
            <Link href={`/${locale}/cart`} onClick={toggleCartDrawer}>
              <Button variant="outline" fullWidth>
                {t("viewCart")}
              </Button>
            </Link>
            <Link href={`/${locale}/checkout`} onClick={toggleCartDrawer}>
              <Button variant="primary" fullWidth className="mt-2">
                {t("checkout")}
              </Button>
            </Link>
          </div>
        </div>
      )}
    </Drawer>
  );
}
