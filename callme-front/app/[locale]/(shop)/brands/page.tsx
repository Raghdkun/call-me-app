"use client";

import { useTranslations, useLocale } from "next-intl";
import { useBrands } from "@/hooks/useProducts";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Skeleton } from "@/components/ui/Skeleton";
import Link from "next/link";
import Image from "next/image";
import { Tag } from "lucide-react";

export default function BrandsPage() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const { data, isLoading } = useBrands();
  const brands = data?.data || [];

  return (
    <div className="container mx-auto px-4 py-6">
      <Breadcrumbs items={[{ label: t("brands") }]} className="mb-6" />
      <h1 className="mb-8 text-2xl font-bold text-foreground">{t("brands")}</h1>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="aspect-square w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
          {brands.map((brand: { id: number; slug: string; name: string; logo?: string }) => (
            <Link
              key={brand.id}
              href={`/${locale}/brands/${brand.slug}`}
              className="group flex flex-col items-center justify-center rounded-xl border border-border bg-background p-6 hover:border-primary hover:shadow-md transition-all"
            >
              {brand.logo ? (
                <Image
                  src={brand.logo}
                  alt={brand.name}
                  width={80}
                  height={80}
                  className="object-contain grayscale group-hover:grayscale-0 transition-all"
                />
              ) : (
                <Tag className="h-10 w-10 text-muted group-hover:text-primary" />
              )}
              <p className="mt-3 text-sm font-medium text-foreground text-center">
                {brand.name}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
