"use client";

import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import {
  Search,
  ShoppingCart,
  Heart,
  User,
  Menu,
  Globe,
} from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { useCartStore } from "@/stores/cartStore";
import { useAppStore } from "@/stores/appStore";
import { Badge } from "@/components/ui/Badge";
import { SearchBar } from "./SearchBar";
import { useState } from "react";

export function Header() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const { isAuthenticated, user } = useAuthStore();
  const { itemCount, toggleDrawer: toggleCartDrawer } = useCartStore();
  const { toggleMobileNav, toggleSearch, isSearchOpen } = useAppStore();
  const otherLocale = locale === "en" ? "ar" : "en";
  const [showSearch, setShowSearch] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-b border-border">
      {/* Top bar */}
      <div className="hidden border-b border-border bg-surface md:block">
        <div className="container mx-auto flex h-8 items-center justify-between px-4 text-xs text-muted">
          <p>{t("freeShipping")}</p>
          <div className="flex items-center gap-4">
            <Link
              href={`/${otherLocale}`}
              locale={otherLocale}
              className="flex items-center gap-1 hover:text-foreground transition-colors"
            >
              <Globe className="h-3 w-3" />
              {locale === "en" ? "العربية" : "English"}
            </Link>
          </div>
        </div>
      </div>

      {/* Main header */}
      <div className="container mx-auto flex h-16 items-center justify-between gap-4 px-4">
        {/* Mobile menu */}
        <button
          onClick={() => toggleMobileNav()}
          className="md:hidden text-foreground"
          aria-label={t("menu")}
        >
          <Menu className="h-6 w-6" />
        </button>

        {/* Logo */}
        <Link href={`/${locale}`} className="flex-shrink-0">
          <span className="text-xl font-bold text-primary">Call Me</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          <Link
            href={`/${locale}`}
            className="text-sm font-medium text-foreground hover:text-primary transition-colors"
          >
            {t("home")}
          </Link>
          <Link
            href={`/${locale}/products`}
            className="text-sm font-medium text-foreground hover:text-primary transition-colors"
          >
            {t("products")}
          </Link>
          <Link
            href={`/${locale}/categories`}
            className="text-sm font-medium text-foreground hover:text-primary transition-colors"
          >
            {t("categories")}
          </Link>
          <Link
            href={`/${locale}/brands`}
            className="text-sm font-medium text-foreground hover:text-primary transition-colors"
          >
            {t("brands")}
          </Link>
        </nav>

        {/* Search - Desktop */}
        <div className="hidden md:flex flex-1 max-w-md mx-4">
          <SearchBar />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Search toggle - Mobile */}
          <button
            onClick={() => {
              setShowSearch(!showSearch);
              toggleSearch();
            }}
            className="md:hidden p-2 text-foreground hover:text-primary transition-colors"
            aria-label={t("search")}
          >
            <Search className="h-5 w-5" />
          </button>

          {/* Wishlist */}
          {isAuthenticated && (
            <Link
              href={`/${locale}/account/wishlist`}
              className="hidden md:flex p-2 text-foreground hover:text-primary transition-colors"
              aria-label={t("wishlist")}
            >
              <Heart className="h-5 w-5" />
            </Link>
          )}

          {/* Cart */}
          <button
            onClick={toggleCartDrawer}
            className="relative p-2 text-foreground hover:text-primary transition-colors"
            aria-label={t("cart")}
          >
            <ShoppingCart className="h-5 w-5" />
            {itemCount() > 0 && (
              <span className="absolute -top-0.5 -end-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                {itemCount() > 99 ? "99+" : itemCount()}
              </span>
            )}
          </button>

          {/* User */}
          {isAuthenticated ? (
            <Link
              href={`/${locale}/account`}
              className="p-2 text-foreground hover:text-primary transition-colors"
              aria-label={t("account")}
            >
              <User className="h-5 w-5" />
            </Link>
          ) : (
            <Link
              href={`/${locale}/login`}
              className="hidden md:inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 transition-colors"
            >
              {t("login")}
            </Link>
          )}
        </div>
      </div>

      {/* Mobile search bar */}
      {showSearch && (
        <div className="border-t border-border p-3 md:hidden">
          <SearchBar autoFocus onClose={() => setShowSearch(false)} />
        </div>
      )}
    </header>
  );
}
