# Storefront (callme-front) — i18n Audit Report

**Date:** 2026-03-07

---

## 1. Translation Files Overview

| File | Leaf Keys | Status |
|------|-----------|--------|
| `messages/en.json` | 454 | Baseline |
| `messages/ar.json` | 454 | 100% parity with en.json |

**en.json and ar.json have identical key structures — no cross-file mismatches.**

### Keys by Namespace

| Namespace | Keys |
|-----------|------|
| about | 18 |
| accessibility | 10 |
| addresses | 29 |
| auth | 35 |
| cart | 24 |
| checkout | 34 |
| common | 27 |
| contact | 17 |
| currency | 5 |
| error | 11 |
| errors | 6 |
| filter | 17 |
| footer | 23 |
| home | 14 |
| nav | 17 |
| notifications | 12 |
| orders | 37 |
| product | 23 |
| profile | 22 |
| pwa | 8 |
| review | 12 |
| search | 8 |
| settings | 21 |
| smartBanner | 5 |
| validation | 7 |
| wishlist | 12 |
| **Total** | **454** |

### i18n Configuration

- **Framework:** `next-intl` with App Router
- **Locales:** `en` (default), `ar`
- **Routing:** `next-intl/routing` with `defineRouting`
- **Request config:** `i18n/request.ts` — dynamic import of `messages/${locale}.json`
- **Middleware:** `middleware.ts` — matches `/ | /(ar|en)/:path*`
- **RTL:** Properly handled (`dir="rtl"` when `locale === "ar"`, Cairo font for Arabic)

**i18n setup is solid. No configuration issues found.**

---

## 2. Missing Translation Keys

These are `t('key')` calls in code that reference keys **not present** in the JSON files.

### `product` namespace (used in many pages)

| Key Used | File(s) | Suggested Value (en) |
|----------|---------|---------------------|
| `product.new` | `components/product/ProductCard.tsx` | `"New"` |
| `product.noProducts` | `components/product/ProductGrid.tsx` | `"No products found"` |
| `product.products` | `app/.../products/page.tsx`, `app/.../products/[slug]/page.tsx` | `"Products"` |
| `product.searchResults` | `app/.../products/page.tsx` | `"Search Results"` |
| `product.allProducts` | `app/.../products/page.tsx` | `"All Products"` |
| `product.share` | `app/.../products/[slug]/page.tsx` | `"Share"` |
| `product.freeShipping` | `app/.../products/[slug]/page.tsx` | `"Free Shipping"` |
| `product.warranty` | `app/.../products/[slug]/page.tsx` | `"Warranty"` |
| `product.returnPolicy` | `app/.../products/[slug]/page.tsx` | `"Easy Returns"` |
| `product.specs` | `app/.../products/[slug]/page.tsx` | `"Specifications"` |
| `product.categories` | `app/.../categories/[slug]/page.tsx` | `"Categories"` |
| `product.brands` | `app/.../brands/[slug]/page.tsx` | `"Brands"` |

### `filter` namespace

| Key Used | File(s) | Suggested Value (en) |
|----------|---------|---------------------|
| `filter.default` | products/page, categories/[slug], brands/[slug] | `"Default"` |
| `filter.priceLowToHigh` | products/page, categories/[slug], brands/[slug] | `"Price: Low to High"` |
| `filter.priceHighToLow` | products/page, categories/[slug], brands/[slug] | `"Price: High to Low"` |
| `filter.newest` | products/page, categories/[slug], brands/[slug] | `"Newest"` |
| `filter.topRated` | products/page, categories/[slug], brands/[slug] | `"Top Rated"` |
| `filter.popular` | products/page | `"Most Popular"` |
| `filter.searchProducts` | products/page | `"Search products..."` |
| `filter.category` | products/page | `"Category"` |
| `filter.allCategories` | products/page | `"All Categories"` |
| `filter.brand` | products/page | `"Brand"` |
| `filter.allBrands` | products/page | `"All Brands"` |
| `filter.min` | products/page | `"Min"` |
| `filter.max` | products/page | `"Max"` |

> **Note:** Some filters already exist with different key names (e.g. `sortPriceLow` vs `priceLowToHigh`, `minPrice` vs `min`). Code and JSON are out of sync.

### `search` namespace

| Key Used | File(s) | Suggested Value (en) |
|----------|---------|---------------------|
| `search.searching` | `components/layout/SearchBar.tsx` | `"Searching..."` |
| `search.viewAll` | `components/layout/SearchBar.tsx` | `"View all results"` |

> **Bug:** `search.noResults` is called without the required `{query}` parameter in SearchBar dropdown. Needs either a separate key or the param passed.

### `cart` namespace

| Key Used | File(s) | Suggested Value (en) |
|----------|---------|---------------------|
| `cart.viewCart` | `components/layout/CartDrawer.tsx` | `"View Cart"` |
| `cart.checkout` | `components/layout/CartDrawer.tsx` | `"Checkout"` |
| `cart.remove` | `components/layout/CartDrawer.tsx`, `app/.../cart/page.tsx` | `"Remove"` |
| `cart.clearCart` | `app/.../cart/page.tsx` | `"Clear Cart"` |
| `cart.orderSummary` | `app/.../cart/page.tsx` | `"Order Summary"` |
| `cart.couponPlaceholder` | `app/.../cart/page.tsx` | `"Enter coupon code"` |
| `cart.apply` | `app/.../cart/page.tsx` | `"Apply"` |
| `cart.calculatedAtCheckout` | `app/.../cart/page.tsx` | `"Calculated at checkout"` |
| `cart.couponError` | `app/.../cart/page.tsx` | `"Invalid coupon code"` |

### `checkout` namespace

| Key Used | File(s) | Suggested Value (en) |
|----------|---------|---------------------|
| `checkout.checkout` | checkout page (breadcrumb) | `"Checkout"` |
| `checkout.cart` | checkout page (breadcrumb) | `"Cart"` |
| `checkout.name` | checkout page | `"Full Name"` |
| `checkout.phone` | checkout page | `"Phone Number"` |
| `checkout.addressLine1` | checkout page | `"Address Line 1"` |
| `checkout.addressLine2` | checkout page | `"Address Line 2"` |
| `checkout.state` | checkout page | `"State / Province"` |
| `checkout.postalCode` | checkout page | `"Postal Code"` |
| `checkout.shipping` | checkout page (summary) | `"Shipping"` |
| `checkout.continueToPayment` | checkout page | `"Continue to Payment"` |
| `checkout.bankTransfer` | checkout page | `"Bank Transfer"` |
| `checkout.back` | checkout page | `"Back"` |
| `checkout.reviewOrder` | checkout page | `"Review Order"` |
| `checkout.orderSummary` | checkout page | `"Order Summary"` |
| `checkout.orderError` | checkout page | `"Failed to place order"` |
| `checkout.address` | checkout page (step label) | `"Address"` |
| `checkout.payment` | checkout page (step label) | `"Payment"` |
| `checkout.review` | checkout page (step label) | `"Review"` |

### `nav` namespace

| Key Used | File(s) | Suggested Value (en) |
|----------|---------|---------------------|
| `nav.hello` | `components/layout/MobileNav.tsx` | `"Hello"` |
| `nav.notifications` | `components/layout/MobileNav.tsx` | `"Notifications"` |

### `review` namespace

| Key Used | File(s) | Suggested Value (en) |
|----------|---------|---------------------|
| `review.reviews` | `app/.../products/[slug]/page.tsx` | `"reviews"` |
| `review.submit` | `app/.../products/[slug]/page.tsx` | `"Submit"` |
| `review.noReviews` | `app/.../products/[slug]/page.tsx` | `"No reviews yet"` |

### `auth` namespace

| Key Used | File(s) | Suggested Value (en) |
|----------|---------|---------------------|
| `auth.resetEmailSent` | `app/.../forgot-password/page.tsx` | `"Check your email for a reset link"` |
| `auth.resetPasswordSubtitle` | `app/.../reset-password/page.tsx` | `"Enter your new password"` |
| `auth.newPassword` | `app/.../reset-password/page.tsx` | `"New Password"` |
| `auth.newPasswordPlaceholder` | `app/.../reset-password/page.tsx` | `"Enter new password"` |

### `common` namespace

| Key Used | File(s) | Suggested Value (en) |
|----------|---------|---------------------|
| `common.pagination` | `components/ui/Pagination.tsx` | `"Pagination"` |
| `common.previous` | `components/ui/Pagination.tsx` | `"Previous"` |

### `home` namespace

| Key Used | File(s) | Suggested Value (en) |
|----------|---------|---------------------|
| `home.shopNow` | `app/.../page.tsx` (home) | `"Shop Now"` |

---

## 3. Hardcoded Strings

### Critical — User-Visible Text (Must Translate)

| File | Line(s) | Hardcoded String | Suggested Key |
|------|---------|-----------------|---------------|
| `components/ui/ErrorBoundary.tsx` | 34 | `"Something went wrong"` | `errors.error` |
| `components/ui/ErrorBoundary.tsx` | 37 | `"An unexpected error occurred."` (fallback) | `errors.errorDesc` |
| `components/ui/ErrorBoundary.tsx` | 42 | `"Try Again"` | `errors.tryAgain` |
| `app/.../categories/page.tsx` | ~57 | `"{count} products"` | `product.productsCount` |
| `settings/page.tsx` | ~99-103 | `"SAR - Saudi Riyal"`, `"USD - US Dollar"`, `"EUR - Euro"`, `"AED - UAE Dirham"`, `"KWD - Kuwaiti Dinar"` | `settings.currencies.*` |
| `app/layout.tsx` | 7 | `"Call Me - Online Store"` | (root metadata — hard to translate) |
| `app/layout.tsx` | 10 | `"Call Me - Your premium online shopping..."` | (root metadata — hard to translate) |
| `contact/page.tsx` | 20-23 | `"+966 50 000 0000"`, `"support@callme.sa"`, `"Riyadh, Saudi Arabia"`, `"Sun - Thu: 9AM - 6PM"` | `contact.info.*.value` |

### Accessibility Labels (Should Translate)

| File | String | Suggested Key |
|------|--------|---------------|
| `components/ui/Modal.tsx` | `aria-label="Close"` | `common.close` |
| `components/ui/Drawer.tsx` | `aria-label="Close"` | `common.close` |
| `components/ui/QuantitySelector.tsx` | `aria-label="Decrease quantity"` | `accessibility.decreaseQuantity` |
| `components/ui/QuantitySelector.tsx` | `aria-label="Increase quantity"` | `accessibility.increaseQuantity` |
| `components/layout/Header.tsx` | `aria-label="Menu"` | `nav.menu` |
| `components/layout/Breadcrumbs.tsx` | `aria-label="Breadcrumb"` | (new key: `accessibility.breadcrumb`) |

### Brand Name (Acceptable but Note)

The string `"Call Me"` appears hardcoded in multiple places (Header, Footer, Login, Register, ForgotPassword, ResetPassword). Since it's a brand name, this is **acceptable** but could use `t("common.appName")` for consistency.

---

## 4. Summary of Required Changes

### New Keys Needed: **~65 keys** across both en.json and ar.json

| Namespace | New Keys Needed | Count |
|-----------|----------------|-------|
| `product` | new, noProducts, products, searchResults, allProducts, share, freeShipping, warranty, returnPolicy, specs, categories, brands | 12 |
| `filter` | default, priceLowToHigh, priceHighToLow, newest, topRated, popular, searchProducts, category, allCategories, brand, allBrands, min, max | 13 |
| `cart` | viewCart, checkout, remove, clearCart, orderSummary, couponPlaceholder, apply, calculatedAtCheckout, couponError | 9 |
| `checkout` | checkout, cart, name, phone, addressLine1, addressLine2, state, postalCode, shipping, continueToPayment, bankTransfer, back, reviewOrder, orderSummary, orderError, address, payment, review | 18 |
| `search` | searching, viewAll | 2 |
| `nav` | hello, notifications | 2 |
| `review` | reviews, submit, noReviews | 3 |
| `auth` | resetEmailSent, resetPasswordSubtitle, newPassword, newPasswordPlaceholder | 4 |
| `common` | pagination, previous | 2 |
| `home` | shopNow | 1 |
| **Total** | | **~66** |

### Hardcoded Strings to Extract: **~11 instances**

Most critical: `ErrorBoundary.tsx` (3 strings), `categories/page.tsx` (1 string), `settings/page.tsx` (5 currency labels), contact info values (4 strings).

### Bug Fixes Needed

1. **`SearchBar.tsx`**: `t("noResults")` called without `{query}` param — the `search.noResults` key expects `{query}`.
2. **`CartDrawer.tsx`**: `t("remove")` should be `t("removeItem")` (existing key).
3. **`ProductsPage`**: Filter keys use different names than JSON (e.g., code uses `ft("min")` but JSON has `filter.minPrice`). Either rename the code calls or add the new keys.
4. **`checkout/page.tsx`**: Several `t()` calls reference keys that exist under different names (e.g., `t("checkout")` should be `t("title")`).

### Architecture Notes

- The root `app/layout.tsx` metadata (`"Call Me - Online Store"`, description) cannot easily use `next-intl` since it's above the locale route segment. Consider moving all metadata to `app/[locale]/layout.tsx` where `getTranslations` is available.
- `ErrorBoundary.tsx` is a class component and cannot use hooks (`useTranslations`). Consider wrapping the fallback UI in a client component that uses the hook, or accept translated props.
