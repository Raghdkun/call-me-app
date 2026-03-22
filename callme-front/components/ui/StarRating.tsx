"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
  onChange?: (rating: number) => void;
  showValue?: boolean;
  className?: string;
}

const sizeMap = {
  sm: "h-3.5 w-3.5",
  md: "h-5 w-5",
  lg: "h-6 w-6",
};

export function StarRating({
  rating,
  maxRating = 5,
  size = "md",
  interactive = false,
  onChange,
  showValue = false,
  className,
}: StarRatingProps) {
  const [hovered, setHovered] = useState(0);

  return (
    <div className={cn("inline-flex items-center gap-0.5", className)}>
      {Array.from({ length: maxRating }).map((_, i) => {
        const starValue = i + 1;
        const displayRating = interactive && hovered > 0 ? hovered : rating;
        const isFilled = starValue <= Math.floor(displayRating);
        const isHalf =
          !isFilled &&
          starValue === Math.ceil(displayRating) &&
          displayRating % 1 >= 0.5;

        return (
          <button
            key={i}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange?.(starValue)}
            onMouseEnter={() => interactive && setHovered(starValue)}
            onMouseLeave={() => interactive && setHovered(0)}
            className={cn(
              "relative transition-colors",
              interactive && "cursor-pointer hover:scale-110"
            )}
          >
            <Star
              className={cn(
                sizeMap[size],
                isFilled || isHalf
                  ? "fill-accent text-accent"
                  : "fill-none text-border"
              )}
            />
            {isHalf && (
              <Star
                className={cn(
                  sizeMap[size],
                  "absolute inset-0 fill-accent text-accent"
                )}
                style={{ clipPath: "inset(0 50% 0 0)" }}
              />
            )}
          </button>
        );
      })}
      {showValue && (
        <span className="ms-1.5 text-sm font-medium text-muted">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}
