"use client";

import { useTranslations } from "next-intl";
import { useWishlist, useToggleWishlist } from "@/hooks/useWishlist";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { Heart, Trash2, ShoppingCart } from "lucide-react";
import { Link } from "@/i18n/routing";
import { useCartStore } from "@/stores/cartStore";
import Image from "next/image";
import type { WishlistItem } from "@/types/theme";

export default function WishlistPage() {
  const t = useTranslations("wishlist");
  const { data, isLoading } = useWishlist();
  const toggleWishlist = useToggleWishlist();
  const addToCart = useCartStore((s) => s.addItem);

  const items: WishlistItem[] = data?.data || [];

  if (isLoading) {
    return (
      <div>
        <h1 className="mb-6 text-2xl font-bold text-foreground">{t("wishlist")}</h1>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-72 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">{t("wishlist")}</h1>
        {items.length > 0 && (
          <span className="text-sm text-muted-foreground">
            {items.length} {t("items")}
          </span>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-12 w-12" />}
          title={t("emptyWishlist")}
          description={t("emptyWishlistDesc")}
          action={
            <Link href="/products">
              <Button>{t("browseProducts")}</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="group relative rounded-lg border border-border bg-card overflow-hidden transition-shadow hover:shadow-md"
            >
              <Link href={`/products/${item.product_slug}`}>
                <div className="relative aspect-square bg-muted">
                  {item.image_url && (
                    <Image
                      src={item.image_url}
                      alt={item.product_name}
                      fill
                      className="object-cover"
                    />
                  )}
                </div>
              </Link>
              <div className="p-3">
                <Link href={`/products/${item.product_slug}`}>
                  <h3 className="text-sm font-medium text-foreground line-clamp-2 hover:text-primary">
                    {item.product_name}
                  </h3>
                </Link>
                <div className="mt-2 flex items-center gap-2">
                  <PriceDisplay price={item.price} />
                  {item.compare_at_price && item.compare_at_price > item.price && (
                    <PriceDisplay price={item.compare_at_price} originalPrice={item.compare_at_price} />
                  )}
                </div>
                <div className="mt-3 flex gap-2">
                  <Button
                    size="sm"
                    className="flex-1"
                    disabled={!item.in_stock}
                    onClick={() =>
                      addToCart({
                        id: item.product_id,
                        product_id: item.product_id,
                        product_name: item.product_name,
                        price: item.price,
                        image_url: item.image_url,
                        quantity: 1,
                        variant_id: null,
                        variant_name: null,
                        stock_quantity: 99,
                        slug: item.product_slug,
                      })
                    }
                  >
                    <ShoppingCart className="h-3 w-3" />
                    {t("addToCart")}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive"
                    onClick={() => toggleWishlist.mutate(item.product_id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
