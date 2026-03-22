"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";
import { Fragment } from "react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  const locale = useLocale();
  const t = useTranslations("nav");
  const ta = useTranslations("accessibility");

  const allItems: BreadcrumbItem[] = [
    { label: t("home"), href: `/${locale}` },
    ...items,
  ];

  return (
    <nav
      aria-label={ta("breadcrumb")}
      className={cn("flex items-center gap-1 text-sm text-muted", className)}
    >
      {allItems.map((item, index) => {
        const isLast = index === allItems.length - 1;
        return (
          <Fragment key={index}>
            {index > 0 && (
              <ChevronRight className="h-3.5 w-3.5 flex-shrink-0 rtl:rotate-180" />
            )}
            {isLast || !item.href ? (
              <span className={cn(isLast && "font-medium text-foreground", "truncate")}>
                {index === 0 ? (
                  <Home className="h-4 w-4 inline-block" />
                ) : (
                  item.label
                )}
              </span>
            ) : (
              <Link
                href={item.href}
                className="truncate hover:text-primary transition-colors"
              >
                {index === 0 ? (
                  <Home className="h-4 w-4" />
                ) : (
                  item.label
                )}
              </Link>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}
