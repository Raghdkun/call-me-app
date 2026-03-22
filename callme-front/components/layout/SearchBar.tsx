"use client";

import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useDebounce } from "@/hooks";
import { useProductSearch } from "@/hooks/useProducts";
import Link from "next/link";
import Image from "next/image";
import { PriceDisplay } from "@/components/ui/PriceDisplay";

interface SearchBarProps {
  autoFocus?: boolean;
  onClose?: () => void;
}

export function SearchBar({ autoFocus, onClose }: SearchBarProps) {
  const t = useTranslations("search");
  const locale = useLocale();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const debouncedQuery = useDebounce(query, 300);
  const { data, isLoading } = useProductSearch(debouncedQuery);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/${locale}/products?q=${encodeURIComponent(query.trim())}`);
      setIsOpen(false);
      onClose?.();
    }
  };

  const products = data?.data || [];

  return (
    <div ref={wrapperRef} className="relative w-full">
      <form onSubmit={handleSubmit}>
        <div className="relative">
          <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => query.length >= 2 && setIsOpen(true)}
            placeholder={t("placeholder")}
            className="h-10 w-full rounded-lg border border-border bg-surface ps-10 pe-10 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setIsOpen(false);
              }}
              className="absolute end-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </form>

      {/* Suggestions dropdown */}
      {isOpen && debouncedQuery.length >= 2 && (
        <div className="absolute top-full mt-1 w-full rounded-xl border border-border bg-background shadow-lg z-50 max-h-80 overflow-y-auto">
          {isLoading ? (
            <div className="p-4 text-center text-sm text-muted">
              {t("searching")}
            </div>
          ) : products.length > 0 ? (
            <div className="p-2">
              {products.slice(0, 6).map((product: { id: number; slug: string; name: string; images?: { url: string }[]; price: number }) => (
                <Link
                  key={product.id}
                  href={`/${locale}/products/${product.slug}`}
                  onClick={() => {
                    setIsOpen(false);
                    onClose?.();
                  }}
                  className="flex items-center gap-3 rounded-lg p-2 hover:bg-surface transition-colors"
                >
                  {product.images?.[0]?.url && (
                    <Image
                      src={product.images[0].url}
                      alt={product.name}
                      width={40}
                      height={40}
                      className="rounded-md object-cover"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{product.name}</p>
                    <p className="text-xs font-semibold text-primary">
                      <PriceDisplay price={product.price} size="sm" />
                    </p>
                  </div>
                </Link>
              ))}
              <Link
                href={`/${locale}/products?q=${encodeURIComponent(debouncedQuery)}`}
                onClick={() => {
                  setIsOpen(false);
                  onClose?.();
                }}
                className="block border-t border-border mt-2 pt-2 text-center text-sm text-primary hover:underline"
              >
                {t("viewAll")}
              </Link>
            </div>
          ) : (
            <div className="p-4 text-center text-sm text-muted">
              {t("noResults")}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
