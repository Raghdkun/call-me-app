"use client";

import { useTranslations, useLocale } from "next-intl";
import { useCategories } from "@/hooks/useProducts";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Skeleton } from "@/components/ui/Skeleton";
import Link from "next/link";
import Image from "next/image";
import { Grid3X3 } from "lucide-react";

export default function CategoriesPage() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const { data, isLoading } = useCategories();
  const categories = data?.data || [];

  return (
    <div className="container mx-auto px-4 py-6">
      <Breadcrumbs items={[{ label: t("categories") }]} className="mb-6" />
      <h1 className="mb-8 text-2xl font-bold text-foreground">{t("categories")}</h1>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[4/3] w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {categories.map((category: { id: number; slug: string; name: string; image?: string; products_count?: number }) => (
            <Link
              key={category.id}
              href={`/${locale}/categories/${category.slug}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-surface border border-border"
            >
              {category.image ? (
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Grid3X3 className="h-12 w-12 text-muted" />
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                <h3 className="text-sm font-semibold text-white">{category.name}</h3>
                {category.products_count !== undefined && (
                  <p className="text-xs text-white/70">
                    {category.products_count} products
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
