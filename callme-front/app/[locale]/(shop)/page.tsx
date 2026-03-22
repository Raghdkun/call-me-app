"use client";

import { useTranslations } from "next-intl";
import { useSliders, useBanners, useLandingSections, useFeaturedProducts } from "@/hooks/useProducts";
import { useCategories } from "@/hooks/useProducts";
import { ProductGrid } from "@/components/product/ProductGrid";
import { BannerSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import Link from "next/link";
import { useLocale } from "next-intl";
import { ChevronRight } from "lucide-react";

export default function HomePage() {
  const t = useTranslations("home");
  const locale = useLocale();
  const { data: slidersData, isLoading: slidersLoading } = useSliders();
  const { data: bannersData, isLoading: bannersLoading } = useBanners();
  const { data: featuredData, isLoading: featuredLoading } = useFeaturedProducts();
  const { data: categoriesData, isLoading: categoriesLoading } = useCategories();
  const { data: sectionsData } = useLandingSections();

  const sliders = slidersData?.data || [];
  const banners = bannersData?.data || [];
  const featured = featuredData?.data || [];
  const categories = categoriesData?.data || [];
  const sections = sectionsData?.data || [];

  return (
    <div>
      {/* Hero Slider */}
      <section className="relative">
        {slidersLoading ? (
          <BannerSkeleton />
        ) : sliders.length > 0 ? (
          <div className="relative h-64 md:h-96 lg:h-[500px] overflow-hidden">
            {sliders[0] && (
              <>
                {sliders[0].image_url && (
                  <Image
                    src={sliders[0].image_url}
                    alt={sliders[0].title || ""}
                    fill
                    className="object-cover"
                    priority
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent flex items-center">
                  <div className="container mx-auto px-4">
                    <div className="max-w-lg text-white">
                      {sliders[0].title && (
                        <h1 className="text-3xl md:text-5xl font-bold mb-4">
                          {sliders[0].title}
                        </h1>
                      )}
                      {sliders[0].subtitle && (
                        <p className="text-lg md:text-xl mb-6 text-white/80">
                          {sliders[0].subtitle}
                        </p>
                      )}
                      {sliders[0].link_url && (
                        <Link href={sliders[0].link_url}>
                          <Button size="lg">{t("shopNow")}</Button>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        ) : null}
      </section>

      {/* Categories */}
      <section className="container mx-auto px-4 py-12">
        <SectionHeader title={t("shopByCategory")} href={`/${locale}/categories`} />
        {categoriesLoading ? (
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="text-center">
                <Skeleton className="mx-auto h-20 w-20 rounded-full" />
                <Skeleton className="mx-auto mt-2 h-4 w-16" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
            {categories.slice(0, 6).map((category: { id: number; slug: string; name: string; image_url?: string | null }) => (
              <Link
                key={category.id}
                href={`/${locale}/categories/${category.slug}`}
                className="group text-center"
              >
                <div className="mx-auto h-20 w-20 rounded-full bg-surface border border-border overflow-hidden group-hover:border-primary transition-colors">
                  {category.image_url ? (
                    <Image
                      src={category.image_url}
                      alt={category.name}
                      width={80}
                      height={80}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-2xl text-muted">
                      {category.name.charAt(0)}
                    </div>
                  )}
                </div>
                <p className="mt-2 text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                  {category.name}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Banners */}
      {banners.length > 0 && (
        <section className="container mx-auto px-4 pb-12">
          <div className="grid gap-4 md:grid-cols-2">
            {banners.slice(0, 2).map((banner: { id: number; image_url: string; title?: string; link_url?: string | null }) => (
              <Link
                key={banner.id}
                href={banner.link_url || "#"}
                className="relative h-40 md:h-56 rounded-xl overflow-hidden group"
              >
                <Image
                  src={banner.image_url}
                  alt={banner.title || ""}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
                {banner.title && (
                  <div className="absolute inset-0 bg-black/30 flex items-end p-6">
                    <h3 className="text-xl font-bold text-white">{banner.title}</h3>
                  </div>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="container mx-auto px-4 pb-12">
        <SectionHeader title={t("featuredProducts")} href={`/${locale}/products`} />
        <ProductGrid
          products={featured}
          isLoading={featuredLoading}
          columns={4}
        />
      </section>

      {/* Dynamic Landing Sections */}
      {sections.map((section) => (
        <section key={section.id} className="container mx-auto px-4 pb-12">
          <SectionHeader title={section.title || ""} />
          <ProductGrid
            products={(section.data?.products as never) || []}
            columns={4}
          />
        </section>
      ))}
    </div>
  );
}

function SectionHeader({ title, href }: { title: string; href?: string }) {
  const t = useTranslations("common");
  return (
    <div className="mb-6 flex items-center justify-between">
      <h2 className="text-xl md:text-2xl font-bold text-foreground">{title}</h2>
      {href && (
        <Link
          href={href}
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          {t("viewAll")}
          <ChevronRight className="h-4 w-4 rtl:rotate-180" />
        </Link>
      )}
    </div>
  );
}
