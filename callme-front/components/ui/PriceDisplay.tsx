"use client";

import { usePriceFormatter } from "@/hooks";
import { cn } from "@/lib/utils";

interface PriceDisplayProps {
  price: number;
  originalPrice?: number;
  currency?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-xl",
};

export function PriceDisplay({
  price,
  originalPrice,
  currency = "SAR",
  size = "md",
  className,
}: PriceDisplayProps) {
  const formatPrice = usePriceFormatter();
  const hasDiscount = originalPrice && originalPrice > price;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span
        className={cn(
          "font-bold text-foreground",
          sizeClasses[size],
          hasDiscount && "text-error"
        )}
      >
        {formatPrice(price, currency)}
      </span>
      {hasDiscount && (
        <span className="text-sm text-muted line-through">
          {formatPrice(originalPrice, currency)}
        </span>
      )}
    </div>
  );
}
