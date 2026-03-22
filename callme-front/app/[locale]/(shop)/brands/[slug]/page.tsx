"use client";

import { use, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useBrand, useProducts } from "@/hooks/useProducts";
import { ProductGrid } from "@/components/product/ProductGrid";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";

export default function BrandDetailPage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug, locale } = use(params);
  const t = useTranslations("product");
  const ft = useTranslations("filter");
  const { data: brandData } = useBrand(slug);
  const brand = brandData?.data;

  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("");

  const { data: productsData, isLoading } = useProducts({
    brand_slug: slug,
    sort: sort as never,
    page,
  });

  const products = productsData?.data || [];
  const meta = productsData?.meta;

  const sortOptions = [
    { value: "", label: ft("default") },
    { value: "price_asc", label: ft("priceLowToHigh") },
    { value: "price_desc", label: ft("priceHighToLow") },
    { value: "newest", label: ft("newest") },
    { value: "rating", label: ft("topRated") },
  ];

  return (
    <div className="container mx-auto px-4 py-6">
      <Breadcrumbs
        items={[
          { label: t("brands"), href: `/${locale}/brands` },
          { label: brand?.name || slug },
        ]}
        className="mb-6"
      />

      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">
          {brand?.name || slug}
        </h1>
        <Select
          options={sortOptions}
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          className="w-48"
        />
      </div>

      <ProductGrid products={products} isLoading={isLoading} />

      {meta && meta.last_page > 1 && (
        <Pagination
          currentPage={page}
          totalPages={meta.last_page}
          onPageChange={setPage}
          className="mt-8"
        />
      )}
    </div>
  );
}
