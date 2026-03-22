"use client";

import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Heart, ShoppingCart, Eye } from "lucide-react";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { Badge } from "@/components/ui/Badge";
import { StarRating } from "@/components/ui/StarRating";
import { useCart } from "@/hooks/useCart";
import { useToggleWishlist, useIsInWishlist } from "@/hooks/useWishlist";
import { useAuthStore } from "@/stores/authStore";
import { calcDiscount, productUrl } from "@/lib/utils";
import type { Product } from "@/types/product";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const locale = useLocale();
  const t = useTranslations("product");
  const { addToCart } = useCart();
  const toggleWishlist = useToggleWishlist();
  const isInWishlist = useIsInWishlist(product.id);
  const { isAuthenticated } = useAuthStore();

  const discount = calcDiscount(product.price, product.compare_at_price ?? product.price);
  const mainImage = product.images?.[0]?.url;

  return (
    <div
      className={cn(
        "group relative rounded-xl border border-border bg-background overflow-hidden transition-shadow hover:shadow-lg",
        className
      )}
    >
      {/* Image */}
      <Link href={productUrl(product.slug)} className="block relative aspect-square overflow-hidden bg-surface">
        {mainImage ? (
          <Image
            src={mainImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted">
            <ShoppingCart className="h-12 w-12" />
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-2 start-2 flex flex-col gap-1">
          {discount > 0 && (
            <Badge variant="error">-{discount}%</Badge>
          )}
          {product.is_featured && <Badge variant="success">{t("new")}</Badge>}
        </div>

        {/* Quick actions */}
        <div className="absolute top-2 end-2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {isAuthenticated && (
            <button
              onClick={(e) => {
                e.preventDefault();
                toggleWishlist.mutate(product.id);
              }}
              className={cn(
                "rounded-full bg-background/90 p-2 shadow-sm backdrop-blur transition-colors",
                isInWishlist
                  ? "text-error"
                  : "text-muted hover:text-error"
              )}
              aria-label={t("addToWishlist")}
            >
              <Heart
                className="h-4 w-4"
                fill={isInWishlist ? "currentColor" : "none"}
              />
            </button>
          )}
          <Link
            href={productUrl(product.slug)}
            className="rounded-full bg-background/90 p-2 shadow-sm backdrop-blur text-muted hover:text-primary transition-colors"
            aria-label={t("quickView")}
          >
            <Eye className="h-4 w-4" />
          </Link>
        </div>
      </Link>

      {/* Content */}
      <div className="p-3">
        {product.brand && (
          <p className="mb-1 text-xs text-muted uppercase tracking-wide">
            {product.brand.name}
          </p>
        )}
        <Link href={productUrl(product.slug)}>
          <h3 className="text-sm font-medium text-foreground line-clamp-2 hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>

        {product.average_rating > 0 && (
          <div className="mt-1">
            <StarRating
              rating={product.average_rating}
              size="sm"
              showValue
            />
          </div>
        )}

        <div className="mt-2 flex items-center justify-between">
          <PriceDisplay
            price={product.price}
            originalPrice={product.compare_at_price ?? undefined}
            size="sm"
          />
          <button
            onClick={() =>
              addToCart.mutate({ product, quantity: 1 })
            }
            className="rounded-lg bg-primary p-2 text-white hover:bg-primary/90 transition-colors"
            aria-label={t("addToCart")}
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
