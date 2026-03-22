"use client";

import { ProductCard } from "./ProductCard";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { useTranslations } from "next-intl";
import { ShoppingBag } from "lucide-react";
import type { Product } from "@/types/product";
import { cn } from "@/lib/utils";

interface ProductGridProps {
  products?: Product[];
  isLoading?: boolean;
  columns?: 2 | 3 | 4;
  emptyMessage?: string;
  className?: string;
}

const colsMap = {
  2: "grid-cols-2 md:grid-cols-2",
  3: "grid-cols-2 md:grid-cols-3",
  4: "grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
};

export function ProductGrid({
  products,
  isLoading,
  columns = 4,
  emptyMessage,
  className,
}: ProductGridProps) {
  const t = useTranslations("product");

  if (isLoading) {
    return <ProductGridSkeleton count={columns * 2} />;
  }

  if (!products || products.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag className="h-16 w-16" />}
        title={emptyMessage || t("noProducts")}
      />
    );
  }

  return (
    <div className={cn("grid gap-4", colsMap[columns], className)}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
