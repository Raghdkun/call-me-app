"use client";

import { useTranslations, useLocale } from "next-intl";
import { useProducts, useCategories, useBrands } from "@/hooks/useProducts";
import { ProductGrid } from "@/components/product/ProductGrid";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import type { ProductFilters } from "@/types/product";

export default function ProductsPage() {
  const t = useTranslations("product");
  const ft = useTranslations("filter");
  const locale = useLocale();
  const searchParams = useSearchParams();

  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<ProductFilters>({
    search: searchParams.get("q") || undefined,
    category_slug: searchParams.get("category") || undefined,
    brand_slug: searchParams.get("brand") || undefined,
    sort: searchParams.get("sort") || undefined,
    page,
  });

  const { data, isLoading } = useProducts({ ...filters, page });
  const { data: categoriesData } = useCategories();
  const { data: brandsData } = useBrands();

  const products = data?.data || [];
  const meta = data?.meta;
  const categories = categoriesData?.data || [];
  const brands = brandsData?.data || [];

  const sortOptions = [
    { value: "", label: ft("default") },
    { value: "price_asc", label: ft("priceLowToHigh") },
    { value: "price_desc", label: ft("priceHighToLow") },
    { value: "newest", label: ft("newest") },
    { value: "rating", label: ft("topRated") },
    { value: "popular", label: ft("popular") },
  ];

  const updateFilter = (key: string, value: string | number | undefined) => {
    setFilters((prev) => ({ ...prev, [key]: value || undefined }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({});
    setPage(1);
  };

  const hasActiveFilters = filters.search || filters.category_slug || filters.brand_slug || filters.min_price || filters.max_price;

  return (
    <div className="container mx-auto px-4 py-6">
      <Breadcrumbs items={[{ label: t("products") }]} className="mb-6" />

      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="text-2xl font-bold text-foreground">
          {filters.search ? `${t("searchResults")}: "${filters.search}"` : t("allProducts")}
        </h1>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="md:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {ft("filters")}
          </Button>
          <Select
            options={sortOptions}
            value={filters.sort || ""}
            onChange={(e) => updateFilter("sort", e.target.value)}
            className="w-48"
          />
        </div>
      </div>

      <div className="flex gap-8">
        {/* Sidebar Filters */}
        <aside className={`w-60 flex-shrink-0 space-y-6 ${showFilters ? "block" : "hidden"} md:block`}>
          {/* Search */}
          <Input
            placeholder={ft("searchProducts")}
            value={filters.search || ""}
            onChange={(e) => updateFilter("search", e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />

          {/* Category */}
          <div>
            <h3 className="mb-2 text-sm font-semibold text-foreground">{ft("category")}</h3>
            <Select
              options={[
                { value: "", label: ft("allCategories") },
                ...categories.map((c: { id: number; slug: string; name: string }) => ({
                  value: c.slug,
                  label: c.name,
                })),
              ]}
              value={filters.category_slug || ""}
              onChange={(e) => updateFilter("category_slug", e.target.value || undefined)}
            />
          </div>

          {/* Brand */}
          <div>
            <h3 className="mb-2 text-sm font-semibold text-foreground">{ft("brand")}</h3>
            <Select
              options={[
                { value: "", label: ft("allBrands") },
                ...brands.map((b: { id: number; slug: string; name: string }) => ({
                  value: b.slug,
                  label: b.name,
                })),
              ]}
              value={filters.brand_slug || ""}
              onChange={(e) => updateFilter("brand_slug", e.target.value || undefined)}
            />
          </div>

          {/* Price Range */}
          <div>
            <h3 className="mb-2 text-sm font-semibold text-foreground">{ft("priceRange")}</h3>
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder={ft("min")}
                value={filters.min_price || ""}
                onChange={(e) => updateFilter("min_price", e.target.value ? Number(e.target.value) : undefined)}
              />
              <Input
                type="number"
                placeholder={ft("max")}
                value={filters.max_price || ""}
                onChange={(e) => updateFilter("max_price", e.target.value ? Number(e.target.value) : undefined)}
              />
            </div>
          </div>

          {/* Clear */}
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters} fullWidth>
              <X className="h-4 w-4" />
              {ft("clearAll")}
            </Button>
          )}
        </aside>

        {/* Products */}
        <div className="flex-1">
          <ProductGrid products={products} isLoading={isLoading} columns={3} />
          {meta && meta.last_page > 1 && (
            <Pagination
              currentPage={page}
              totalPages={meta.last_page}
              onPageChange={setPage}
              className="mt-8"
            />
          )}
        </div>
      </div>
    </div>
  );
}
