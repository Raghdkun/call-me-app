"use client";

import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { useAppStore } from "@/stores/appStore";
import { useAuthStore } from "@/stores/authStore";
import { useLogout } from "@/hooks/useAuth";
import { Drawer } from "@/components/ui/Drawer";
import {
  Home,
  ShoppingBag,
  Grid3X3,
  Tag,
  User,
  Heart,
  Package,
  Bell,
  Settings,
  LogOut,
  LogIn,
  UserPlus,
  Globe,
} from "lucide-react";

export function MobileNav() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const { isMobileNavOpen, toggleMobileNav } = useAppStore();
  const { isAuthenticated, user } = useAuthStore();
  const logout = useLogout();
  const otherLocale = locale === "en" ? "ar" : "en";

  const NavLink = ({
    href,
    icon: Icon,
    label,
  }: {
    href: string;
    icon: React.ElementType;
    label: string;
  }) => (
    <Link
      href={href}
      onClick={() => toggleMobileNav()}
      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-surface transition-colors"
    >
      <Icon className="h-5 w-5 text-muted" />
      {label}
    </Link>
  );

  return (
    <Drawer
      isOpen={isMobileNavOpen}
      onClose={toggleMobileNav}
      title={t("menu")}
      side="left"
    >
      <nav className="flex flex-col gap-1">
        {/* User greeting */}
        {isAuthenticated && user && (
          <div className="mb-4 rounded-lg bg-surface p-3">
            <p className="text-sm font-semibold text-foreground">
              {t("hello")}, {user.name}
            </p>
            <p className="text-xs text-muted">{user.email}</p>
          </div>
        )}

        {/* Main navigation */}
        <NavLink href={`/${locale}`} icon={Home} label={t("home")} />
        <NavLink
          href={`/${locale}/products`}
          icon={ShoppingBag}
          label={t("products")}
        />
        <NavLink
          href={`/${locale}/categories`}
          icon={Grid3X3}
          label={t("categories")}
        />
        <NavLink href={`/${locale}/brands`} icon={Tag} label={t("brands")} />

        <hr className="my-3 border-border" />

        {/* Account */}
        {isAuthenticated ? (
          <>
            <NavLink
              href={`/${locale}/account`}
              icon={User}
              label={t("account")}
            />
            <NavLink
              href={`/${locale}/account/orders`}
              icon={Package}
              label={t("orders")}
            />
            <NavLink
              href={`/${locale}/account/wishlist`}
              icon={Heart}
              label={t("wishlist")}
            />
            <NavLink
              href={`/${locale}/account/notifications`}
              icon={Bell}
              label={t("notifications")}
            />
            <NavLink
              href={`/${locale}/account/settings`}
              icon={Settings}
              label={t("settings")}
            />
            <hr className="my-3 border-border" />
            <button
              onClick={() => {
                logout.mutate();
                toggleMobileNav();
              }}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-error hover:bg-error/5 transition-colors"
            >
              <LogOut className="h-5 w-5" />
              {t("logout")}
            </button>
          </>
        ) : (
          <>
            <NavLink
              href={`/${locale}/login`}
              icon={LogIn}
              label={t("login")}
            />
            <NavLink
              href={`/${locale}/register`}
              icon={UserPlus}
              label={t("register")}
            />
          </>
        )}

        <hr className="my-3 border-border" />

        {/* Language switch */}
        <Link
          href={`/${otherLocale}`}
          locale={otherLocale}
          onClick={() => toggleMobileNav()}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-surface transition-colors"
        >
          <Globe className="h-5 w-5 text-muted" />
          {locale === "en" ? "العربية" : "English"}
        </Link>
      </nav>
    </Drawer>
  );
}
