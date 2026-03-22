"use client";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { CartDrawer } from "@/components/layout/CartDrawer";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import {
  User,
  Package,
  Heart,
  MapPin,
  Bell,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useTranslations("profile");
  const locale = useLocale();
  const pathname = usePathname();

  const links = [
    { href: `/${locale}/account`, icon: User, label: t("profile") },
    { href: `/${locale}/account/orders`, icon: Package, label: t("orders") },
    { href: `/${locale}/account/wishlist`, icon: Heart, label: t("wishlist") },
    { href: `/${locale}/account/addresses`, icon: MapPin, label: t("addresses") },
    {
      href: `/${locale}/account/notifications`,
      icon: Bell,
      label: t("notifications"),
    },
    {
      href: `/${locale}/account/settings`,
      icon: Settings,
      label: t("settings"),
    },
  ];

  return (
    <>
      <Header />
      <MobileNav />
      <CartDrawer />
      <div className="container mx-auto min-h-[60vh] px-4 py-8">
        <div className="flex gap-8">
          {/* Sidebar */}
          <aside className="hidden w-60 flex-shrink-0 md:block">
            <nav className="sticky top-24 space-y-1">
              {links.map(({ href, icon: Icon, label }) => (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    pathname === href
                      ? "bg-primary/10 text-primary"
                      : "text-muted hover:bg-surface hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              ))}
            </nav>
          </aside>

          {/* Content */}
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
      <Footer />
    </>
  );
}
