"use client";

import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { cmsApi } from "@/lib/api";
import Image from "next/image";
import { Skeleton } from "@/components/ui/Skeleton";
import { Users, Target, Award, Heart } from "lucide-react";

const values = [
  { icon: Target, key: "mission" },
  { icon: Award, key: "quality" },
  { icon: Heart, key: "customer" },
  { icon: Users, key: "community" },
];

export default function AboutPage() {
  const t = useTranslations("about");

  const { data, isLoading } = useQuery({
    queryKey: ["cms", "about"],
    queryFn: () => cmsApi.getPage("about"),
  });

  const page = data?.data;

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-8 py-8">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl py-8">
      <h1 className="mb-8 text-center text-3xl font-bold text-foreground md:text-4xl">
        {t("title")}
      </h1>

      {/* Hero Section */}
      <div className="relative mb-12 h-64 overflow-hidden rounded-xl bg-gradient-to-r from-primary/10 to-primary/5 md:h-80">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center px-6">
            <h2 className="text-2xl font-bold text-foreground md:text-3xl">
              {t("tagline")}
            </h2>
            <p className="mt-3 text-lg text-muted-foreground">{t("subtitle")}</p>
          </div>
        </div>
      </div>

      {/* Story */}
      <div className="mb-12">
        <h2 className="mb-4 text-2xl font-bold text-foreground">{t("ourStory")}</h2>
        {page?.content ? (
          <div
            className="prose prose-gray max-w-none dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: page.content }}
          />
        ) : (
          <p className="text-muted-foreground leading-relaxed">{t("storyText")}</p>
        )}
      </div>

      {/* Values */}
      <div className="mb-12">
        <h2 className="mb-6 text-center text-2xl font-bold text-foreground">
          {t("ourValues")}
        </h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {values.map(({ icon: Icon, key }) => (
            <div
              key={key}
              className="rounded-lg border border-border bg-card p-6 text-center transition-shadow hover:shadow-md"
            >
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">
                {t(`values.${key}.title`)}
              </h3>
              <p className="text-sm text-muted-foreground">
                {t(`values.${key}.description`)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 rounded-xl bg-primary/5 p-8 md:grid-cols-4">
        {[
          { value: "10K+", label: t("stats.customers") },
          { value: "500+", label: t("stats.products") },
          { value: "50+", label: t("stats.brands") },
          { value: "99%", label: t("stats.satisfaction") },
        ].map((stat) => (
          <div key={stat.label} className="text-center">
            <p className="text-2xl font-bold text-primary md:text-3xl">{stat.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
