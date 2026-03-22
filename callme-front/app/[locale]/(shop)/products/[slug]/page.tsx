"use client";

import { useTranslations, useLocale } from "next-intl";
import { use, useState } from "react";
import { useProduct, useProductReviews, useCreateReview } from "@/hooks/useProducts";
import { useCart } from "@/hooks/useCart";
import { useToggleWishlist, useIsInWishlist } from "@/hooks/useWishlist";
import { useAuthStore } from "@/stores/authStore";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { StarRating } from "@/components/ui/StarRating";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { QuantitySelector } from "@/components/ui/QuantitySelector";
import { Textarea } from "@/components/ui/Textarea";
import { Skeleton } from "@/components/ui/Skeleton";
import { ProductGrid } from "@/components/product/ProductGrid";
import { Heart, ShoppingCart, Share2, Check, Truck, Shield, RotateCcw } from "lucide-react";
import Image from "next/image";
import { calcDiscount, formatDate } from "@/lib/utils";

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug, locale } = use(params);
  const t = useTranslations("product");
  const rt = useTranslations("review");
  const { data, isLoading } = useProduct(slug);
  const product = data?.data;
  const { data: reviewsData } = useProductReviews(product?.id || 0);
  const { addToCart } = useCart();
  const toggleWishlist = useToggleWishlist();
  const isInWishlist = useIsInWishlist(product?.id || 0);
  const { isAuthenticated } = useAuthStore();
  const createReview = useCreateReview(product?.id || 0);

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<number | undefined>();
  const [quantity, setQuantity] = useState(1);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [activeTab, setActiveTab] = useState<"description" | "specs" | "reviews">("description");

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="grid gap-8 md:grid-cols-2">
          <Skeleton className="aspect-square w-full rounded-xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-10 w-1/3" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const discount = calcDiscount(product.price, product.compare_at_price ?? product.price);
  const images = product.images || [];
  const reviews = reviewsData?.data || [];
  const variant = product.variants?.find((v) => v.id === selectedVariant);
  const currentPrice = variant?.price || product.price;

  const handleAddToCart = () => {
    addToCart.mutate({ product, variant, quantity });
  };

  const handleReviewSubmit = () => {
    if (reviewRating > 0 && reviewComment.trim()) {
      createReview.mutate(
        { rating: reviewRating, comment: reviewComment },
        {
          onSuccess: () => {
            setReviewRating(0);
            setReviewComment("");
          },
        }
      );
    }
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <Breadcrumbs
        items={[
          { label: t("products"), href: `/${locale}/products` },
          { label: product.name },
        ]}
        className="mb-6"
      />

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Images */}
        <div>
          <div className="relative aspect-square overflow-hidden rounded-xl bg-surface">
            {images.length > 0 ? (
              <Image
                src={images[selectedImage]?.url || ""}
                alt={product.name}
                fill
                className="object-contain"
                priority
              />
            ) : (
              <div className="flex h-full items-center justify-center text-muted">
                <ShoppingCart className="h-24 w-24" />
              </div>
            )}
            {discount > 0 && (
              <Badge variant="error" className="absolute top-4 start-4 text-base px-3 py-1">
                -{discount}%
              </Badge>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                    selectedImage === i ? "border-primary" : "border-border"
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={`${product.name} ${i + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          {product.brand && (
            <p className="mb-2 text-sm font-medium text-muted uppercase tracking-wide">
              {product.brand.name}
            </p>
          )}
          <h1 className="text-2xl font-bold text-foreground md:text-3xl">{product.name}</h1>

          {product.average_rating > 0 && (
            <div className="mt-2 flex items-center gap-2">
              <StarRating rating={product.average_rating} showValue />
              <span className="text-sm text-muted">
                ({product.review_count || 0} {rt("reviews")})
              </span>
            </div>
          )}

          <div className="mt-4">
            <PriceDisplay
              price={currentPrice}
              originalPrice={product.compare_at_price ?? undefined}
              size="lg"
            />
          </div>

          {product.short_description && (
            <p className="mt-4 text-sm text-muted leading-relaxed">
              {product.short_description}
            </p>
          )}

          {/* Variants */}
          {product.variants && product.variants.length > 0 && (
            <div className="mt-6">
              <h3 className="mb-2 text-sm font-semibold text-foreground">
                {t("selectVariant")}
              </h3>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVariant(v.id)}
                    className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                      selectedVariant === v.id
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-foreground hover:border-primary"
                    }`}
                  >
                    {v.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Add to Cart */}
          <div className="mt-6 flex items-center gap-4">
            <QuantitySelector
              quantity={quantity}
              max={product.stock_quantity || 99}
              onChange={setQuantity}
            />
            <Button
              onClick={handleAddToCart}
              isLoading={addToCart.isPending}
              className="flex-1"
              size="lg"
              disabled={product.stock_quantity === 0}
            >
              <ShoppingCart className="h-5 w-5" />
              {product.stock_quantity === 0 ? t("outOfStock") : t("addToCart")}
            </Button>
          </div>

          {/* Secondary actions */}
          <div className="mt-4 flex gap-3">
            {isAuthenticated && (
              <Button
                variant="outline"
                onClick={() => toggleWishlist.mutate(product.id)}
              >
                <Heart
                  className="h-4 w-4"
                  fill={isInWishlist ? "currentColor" : "none"}
                />
                {isInWishlist ? t("removeFromWishlist") : t("addToWishlist")}
              </Button>
            )}
            <Button variant="ghost">
              <Share2 className="h-4 w-4" />
              {t("share")}
            </Button>
          </div>

          {/* Trust badges */}
          <div className="mt-8 grid grid-cols-3 gap-4 rounded-xl bg-surface p-4">
            <div className="text-center">
              <Truck className="mx-auto h-6 w-6 text-primary" />
              <p className="mt-1 text-xs font-medium">{t("freeShipping")}</p>
            </div>
            <div className="text-center">
              <Shield className="mx-auto h-6 w-6 text-primary" />
              <p className="mt-1 text-xs font-medium">{t("warranty")}</p>
            </div>
            <div className="text-center">
              <RotateCcw className="mx-auto h-6 w-6 text-primary" />
              <p className="mt-1 text-xs font-medium">{t("returnPolicy")}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-12">
        <div className="flex border-b border-border">
          {(["description", "specs", "reviews"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${
                activeTab === tab
                  ? "border-primary text-primary"
                  : "border-transparent text-muted hover:text-foreground"
              }`}
            >
              {t(tab)}
              {tab === "reviews" && ` (${reviews.length})`}
            </button>
          ))}
        </div>

        <div className="py-6">
          {activeTab === "description" && (
            <div
              className="prose prose-sm max-w-none text-muted"
              dangerouslySetInnerHTML={{ __html: product.description || "" }}
            />
          )}

          {activeTab === "specs" && product.specifications && (
            <div className="space-y-2">
              {product.specifications.map((spec, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-lg bg-surface px-4 py-3 text-sm"
                >
                  <span className="font-medium text-foreground">{spec.key}</span>
                  <span className="text-muted">{spec.value}</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="space-y-6">
              {isAuthenticated && (
                <div className="rounded-xl border border-border p-4">
                  <h3 className="mb-3 text-sm font-semibold">{rt("writeReview")}</h3>
                  <StarRating
                    rating={reviewRating}
                    interactive
                    onChange={setReviewRating}
                    className="mb-3"
                  />
                  <Textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder={rt("reviewPlaceholder")}
                    className="mb-3"
                  />
                  <Button
                    size="sm"
                    onClick={handleReviewSubmit}
                    isLoading={createReview.isPending}
                    disabled={!reviewRating || !reviewComment.trim()}
                  >
                    {rt("submit")}
                  </Button>
                </div>
              )}

              {reviews.length > 0 ? (
                reviews.map((review: { id: number; user?: { name: string }; rating: number; comment: string; created_at: string }) => (
                  <div key={review.id} className="border-b border-border pb-4 last:border-0">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold">{review.user?.name}</p>
                        <StarRating rating={review.rating} size="sm" />
                      </div>
                      <span className="text-xs text-muted">
                        {formatDate(review.created_at)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-muted">{review.comment}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted">{rt("noReviews")}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
