"use client";

import { Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

interface QuantitySelectorProps {
  quantity: number;
  min?: number;
  max?: number;
  onChange: (quantity: number) => void;
  className?: string;
  size?: "sm" | "md";
}

export function QuantitySelector({
  quantity,
  min = 1,
  max = 99,
  onChange,
  className,
  size = "md",
}: QuantitySelectorProps) {
  const t = useTranslations("accessibility");
  const btnSize = size === "sm" ? "h-7 w-7" : "h-9 w-9";
  const textSize = size === "sm" ? "w-8 text-sm" : "w-10 text-base";

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-lg border border-border",
        className
      )}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, quantity - 1))}
        disabled={quantity <= min}
        className={cn(
          btnSize,
          "inline-flex items-center justify-center text-muted hover:bg-surface hover:text-foreground transition-colors rounded-s-lg disabled:opacity-50"
        )}
        aria-label={t("decreaseQuantity")}
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span
        className={cn(
          textSize,
          "inline-flex items-center justify-center font-medium text-foreground border-x border-border"
        )}
      >
        {quantity}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, quantity + 1))}
        disabled={quantity >= max}
        className={cn(
          btnSize,
          "inline-flex items-center justify-center text-muted hover:bg-surface hover:text-foreground transition-colors rounded-e-lg disabled:opacity-50"
        )}
        aria-label={t("increaseQuantity")}
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
