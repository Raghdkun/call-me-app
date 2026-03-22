# Call Me — Frontend Web Store (callme-front)

> **Version:** 1.0.0  
> **Last Updated:** 2026-03-03

---

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Pages & Routes](#pages--routes)
5. [Components Architecture](#components-architecture)
6. [PWA Configuration](#pwa-configuration)
7. [State Management](#state-management)
8. [API Integration](#api-integration)
9. [Real-Time (WebSocket)](#real-time-websocket)
10. [SEO & Performance](#seo--performance)
11. [Responsive Design](#responsive-design)
12. [Dynamic Theming](#dynamic-theming)
13. [Localization (AR/EN)](#localization-aren)
14. [Map Integration](#map-integration)
15. [Currency Display](#currency-display)
16. [Smart App Banner & Deep Links](#smart-app-banner--deep-links)
17. [Implementation Tasks](#implementation-tasks)

---

## Overview

The **callme-front** is the customer-facing e-commerce web application. It provides a modern, responsive shopping experience for browsing and purchasing phones, accessories, speakers, and tech products. Built as a Progressive Web App (PWA), it works seamlessly across all devices and can be installed on mobile home screens.

---

## Tech Stack

| Technology | Version | Purpose |
|-----------|---------|---------|
| Next.js | 16 | React framework (App Router, Server Components) |
| React | 19+ | UI library |
| TypeScript | 5.x | Type safety |
| Tailwind CSS | 4 | Utility-first styling |
| PWA | next-pwa / serwist | Progressive Web App support |
| Laravel Echo | Latest | WebSocket client (Reverb) |
| Zustand | Latest | Client state management |
| React Query (TanStack) | v5 | Server state management |
| React Hook Form | Latest | Form handling |
| Zod | Latest | Validation schemas |
| Leaflet | Latest | Free map integration |
| @react-google-maps/api | Latest | Google Maps (optional) |
| Framer Motion | Latest | Animations |
| Swiper | Latest | Sliders/carousels |
| next-intl | Latest | Internationalization (future) |
| Stripe.js | Latest | Stripe Elements |
| nuqs | Latest | URL state management (filters) |

---

## Project Structure

```
callme-front/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── register/
│   │   │   └── page.tsx
│   │   ├── forgot-password/
│   │   │   └── page.tsx
│   │   ├── reset-password/
│   │   │   └── page.tsx
│   │   ├── verify-email/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   ├── (shop)/
│   │   ├── page.tsx                        # Home page
│   │   ├── products/
│   │   │   ├── page.tsx                    # Product listing/search
│   │   │   └── [slug]/
│   │   │       └── page.tsx                # Product detail
│   │   ├── categories/
│   │   │   └── [slug]/
│   │   │       └── page.tsx                # Category products
│   │   ├── brands/
│   │   │   └── [slug]/
│   │   │       └── page.tsx                # Brand products
│   │   ├── collections/
│   │   │   └── [slug]/
│   │   │       └── page.tsx                # Collection products
│   │   ├── cart/
│   │   │   └── page.tsx                    # Shopping cart
│   │   ├── checkout/
│   │   │   └── page.tsx                    # Multi-step checkout
│   │   ├── search/
│   │   │   └── page.tsx                    # Search results
│   │   └── layout.tsx                      # Shop layout (header, footer)
│   ├── (account)/
│   │   ├── profile/
│   │   │   └── page.tsx                    # User profile
│   │   ├── orders/
│   │   │   ├── page.tsx                    # Order history
│   │   │   └── [id]/
│   │   │       └── page.tsx                # Order detail + tracking
│   │   ├── addresses/
│   │   │   └── page.tsx                    # Address management
│   │   ├── wishlist/
│   │   │   └── page.tsx                    # Wishlist
│   │   ├── notifications/
│   │   │   └── page.tsx                    # Notifications center
│   │   └── layout.tsx                      # Account sidebar layout
│   ├── (pages)/
│   │   ├── about/
│   │   │   └── page.tsx
│   │   ├── contact/
│   │   │   └── page.tsx
│   │   ├── [slug]/
│   │   │   └── page.tsx                    # Dynamic CMS pages
│   │   └── layout.tsx
│   ├── landing/
│   │   └── page.tsx                        # CMS-driven landing page
│   ├── api/
│   │   └── webhooks/
│   │       └── stripe/
│   │           └── route.ts                # Stripe webhook (if needed)
│   ├── globals.css
│   ├── layout.tsx                          # Root layout
│   ├── manifest.ts                         # PWA manifest (dynamic)
│   ├── not-found.tsx
│   ├── error.tsx
│   ├── loading.tsx
│   └── sitemap.ts                          # Dynamic sitemap
├── components/
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── MobileHeader.tsx
│   │   ├── Footer.tsx
│   │   ├── Navigation.tsx
│   │   ├── MobileNav.tsx
│   │   ├── SearchBar.tsx
│   │   ├── CartDrawer.tsx
│   │   ├── AnnouncementBar.tsx
│   │   └── Breadcrumbs.tsx
│   ├── product/
│   │   ├── ProductCard.tsx
│   │   ├── ProductGrid.tsx
│   │   ├── ProductGallery.tsx
│   │   ├── ProductInfo.tsx
│   │   ├── ProductVariantSelector.tsx
│   │   ├── ProductSpecifications.tsx
│   │   ├── ProductReviews.tsx
│   │   ├── ReviewForm.tsx
│   │   ├── RelatedProducts.tsx
│   │   ├── ProductQuickView.tsx
│   │   └── ProductFilters.tsx
│   ├── cart/
│   │   ├── CartItem.tsx
│   │   ├── CartSummary.tsx
│   │   ├── CouponInput.tsx
│   │   └── EmptyCart.tsx
│   ├── checkout/
│   │   ├── CheckoutSteps.tsx
│   │   ├── AddressForm.tsx
│   │   ├── AddressSelector.tsx
│   │   ├── ShippingMethodSelector.tsx
│   │   ├── PaymentMethodSelector.tsx
│   │   ├── StripePaymentForm.tsx
│   │   ├── OrderSummary.tsx
│   │   ├── MapLocationPicker.tsx
│   │   └── CheckoutSuccess.tsx
│   ├── home/
│   │   ├── HeroSlider.tsx
│   │   ├── FeaturedProducts.tsx
│   │   ├── CategoryGrid.tsx
│   │   ├── BrandShowcase.tsx
│   │   ├── PromotionBanner.tsx
│   │   ├── CollectionSection.tsx
│   │   ├── NewArrivals.tsx
│   │   ├── DealsSection.tsx
│   │   ├── TestimonialSection.tsx
│   │   └── NewsletterSignup.tsx
│   ├── common/
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Select.tsx
│   │   ├── Modal.tsx
│   │   ├── Drawer.tsx
│   │   ├── Toast.tsx
│   │   ├── Badge.tsx
│   │   ├── Skeleton.tsx
│   │   ├── Pagination.tsx
│   │   ├── Rating.tsx
│   │   ├── PriceDisplay.tsx
│   │   ├── QuantitySelector.tsx
│   │   ├── EmptyState.tsx
│   │   ├── ErrorBoundary.tsx
│   │   └── LoadingSpinner.tsx
│   ├── landing/
│   │   ├── LandingHero.tsx
│   │   ├── LandingFeatures.tsx
│   │   ├── LandingVideo.tsx
│   │   ├── LandingCTA.tsx
│   │   ├── LandingTestimonials.tsx
│   │   └── LandingBlock.tsx
│   ├── account/
│   │   ├── AccountSidebar.tsx
│   │   ├── OrderCard.tsx
│   │   ├── OrderTimeline.tsx
│   │   ├── AddressCard.tsx
│   │   └── ProfileForm.tsx
│   ├── map/
│   │   ├── LeafletMap.tsx
│   │   ├── GoogleMap.tsx
│   │   └── MapPicker.tsx
│   └── pwa/
│       ├── InstallPrompt.tsx
│       └── OfflineIndicator.tsx
├── hooks/
│   ├── useAuth.ts
│   ├── useCart.ts
│   ├── useProducts.ts
│   ├── useOrders.ts
│   ├── useWishlist.ts
│   ├── useSearch.ts
│   ├── useDebounce.ts
│   ├── useMediaQuery.ts
│   ├── useIntersectionObserver.ts
│   ├── useWebSocket.ts
│   ├── useTheme.ts
│   └── useNotifications.ts
├── lib/
│   ├── api/
│   │   ├── client.ts                      # Axios/fetch client with interceptors
│   │   ├── products.ts                    # Product API calls
│   │   ├── cart.ts                        # Cart API calls
│   │   ├── orders.ts                      # Order API calls
│   │   ├── auth.ts                        # Auth API calls
│   │   ├── cms.ts                         # CMS API calls
│   │   ├── search.ts                      # Search API calls
│   │   └── theme.ts                       # Theme/metadata API calls
│   ├── echo.ts                            # Laravel Echo configuration
│   ├── stripe.ts                          # Stripe initialization
│   ├── utils.ts                           # Utility functions
│   ├── constants.ts                       # App constants
│   └── validators.ts                      # Zod schemas
├── providers/
│   ├── QueryProvider.tsx                  # TanStack Query provider
│   ├── AuthProvider.tsx                   # Auth context
│   ├── CartProvider.tsx                   # Cart context
│   ├── ThemeProvider.tsx                  # Dynamic theme provider
│   ├── ToastProvider.tsx                  # Toast notifications
│   └── WebSocketProvider.tsx              # Echo/Reverb provider
├── stores/
│   ├── cartStore.ts                       # Zustand cart store
│   ├── authStore.ts                       # Zustand auth store
│   ├── uiStore.ts                         # UI state (modals, drawers)
│   └── notificationStore.ts              # Notification state
├── types/
│   ├── product.ts
│   ├── order.ts
│   ├── cart.ts
│   ├── user.ts
│   ├── cms.ts
│   ├── api.ts
│   └── theme.ts
├── public/
│   ├── icons/                             # PWA icons (dynamically managed)
│   ├── images/
│   └── sw.js                              # Service worker
├── middleware.ts                           # Auth & route protection
├── next.config.ts
├── tailwind.config.ts
├── postcss.config.mjs
├── tsconfig.json
├── package.json
├── Dockerfile
├── Dockerfile.dev
└── .env.local.example
```

---

## Pages & Routes

### Public Routes

| Route | Page | Description |
|-------|------|-------------|
| `/` | Home | Store home with sliders, banners, collections |
| `/products` | Product Listing | All products with filters |
| `/products/[slug]` | Product Detail | Product info, gallery, reviews |
| `/categories/[slug]` | Category | Products by category |
| `/brands/[slug]` | Brand | Products by brand |
| `/collections/[slug]` | Collection | Curated product groups |
| `/search?q=` | Search Results | Search with filters |
| `/cart` | Cart | Shopping cart |
| `/landing` | Landing Page | CMS-driven marketing page |
| `/about` | About | About page |
| `/contact` | Contact | Contact page |
| `/[slug]` | Dynamic Page | CMS pages (terms, privacy, etc.) |

### Auth Routes

| Route | Page | Description |
|-------|------|-------------|
| `/login` | Login | Email/password login |
| `/register` | Register | New account |
| `/forgot-password` | Forgot Password | Request reset email |
| `/reset-password` | Reset Password | Set new password |
| `/verify-email` | Verify Email | Email verification |

### Protected Routes (require authentication)

| Route | Page | Description |
|-------|------|-------------|
| `/checkout` | Checkout | Multi-step checkout |
| `/profile` | Profile | Edit profile |
| `/orders` | Orders | Order history |
| `/orders/[id]` | Order Detail | Order tracking |
| `/addresses` | Addresses | Manage addresses |
| `/wishlist` | Wishlist | Saved products |
| `/notifications` | Notifications | Notification center |

---

## Components Architecture

### Design System Tokens

All components use Tailwind CSS 4 with CSS custom properties driven by the dynamic theme fetched from the API:

```css
/* globals.css */
@import "tailwindcss";

@theme {
  --color-primary: var(--callme-primary, #3B82F6);
  --color-secondary: var(--callme-secondary, #10B981);
  --color-accent: var(--callme-accent, #F59E0B);
  --color-background: var(--callme-background, #FFFFFF);
  --color-surface: var(--callme-surface, #F9FAFB);
  --color-text: var(--callme-text, #1F2937);
  --color-text-secondary: var(--callme-text-secondary, #6B7280);
  --color-border: var(--callme-border, #E5E7EB);
  --color-error: var(--callme-error, #EF4444);
  --color-success: var(--callme-success, #10B981);
  --color-warning: var(--callme-warning, #F59E0B);
  --font-sans: var(--callme-font, 'Inter'), sans-serif;
  --radius-default: var(--callme-radius, 8px);
}
```

### Component Hierarchy

```
RootLayout
├── ThemeProvider (injects CSS variables from API)
├── QueryProvider (TanStack Query)
├── AuthProvider
├── CartProvider
├── WebSocketProvider
├── ToastProvider
└── ShopLayout
    ├── AnnouncementBar
    ├── Header
    │   ├── Logo
    │   ├── Navigation
    │   ├── SearchBar
    │   ├── CartIcon (with count badge)
    │   ├── WishlistIcon
    │   └── UserMenu
    ├── MobileHeader (responsive)
    │   ├── HamburgerMenu
    │   ├── Logo
    │   ├── SearchIcon
    │   └── CartIcon
    ├── MobileNav (drawer)
    ├── Breadcrumbs
    ├── {Page Content}
    └── Footer
        ├── FooterLinks
        ├── SocialLinks
        ├── NewsletterForm
        └── Copyright
```

---

## PWA Configuration

### Dynamic Manifest

```typescript
// app/manifest.ts
import type { MetadataRoute } from 'next';

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  // Fetch app metadata from API
  const metadata = await fetch(`${process.env.API_URL}/api/v1/app-metadata/web`).then(r => r.json());
  
  return {
    name: metadata.data.app_name,
    short_name: metadata.data.app_short_name,
    description: metadata.data.description,
    start_url: '/',
    display: 'standalone',
    background_color: metadata.data.background_color,
    theme_color: metadata.data.theme_color,
    icons: [
      { src: metadata.data.icon_192_url || '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: metadata.data.icon_512_url || '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
```

### Service Worker Features

- **Offline Page:** Show cached version when offline
- **Cache Strategies:** Cache-first for static assets, network-first for API
- **Background Sync:** Retry failed requests when online
- **Push Notifications:** Handle FCM push events
- **Install Prompt:** Custom install banner for mobile users

---

## State Management

### Zustand Stores (Client State)

```typescript
// stores/cartStore.ts
interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, qty: number) => void;
  clearCart: () => void;
  toggleDrawer: () => void;
}
```

### TanStack Query (Server State)

```typescript
// hooks/useProducts.ts
export function useProducts(filters: ProductFilters) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: () => productApi.list(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: ['product', slug],
    queryFn: () => productApi.getBySlug(slug),
  });
}
```

---

## API Integration

### HTTP Client

```typescript
// lib/api/client.ts
import axios from 'axios';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true, // for httpOnly cookies
});

// Request interceptor: attach access token
apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor: handle 401, refresh token
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Try refresh token
      const refreshed = await refreshToken();
      if (refreshed) return apiClient.request(error.config);
      // Redirect to login
      redirectToLogin();
    }
    // Transform to friendly error
    throw transformError(error);
  }
);
```

### Error Handling (Frontend)

```typescript
// lib/api/client.ts
function transformError(error: AxiosError): AppError {
  const data = error.response?.data as ApiErrorResponse;
  return {
    message: data?.message || 'Something went wrong. Please try again.',
    errorCode: data?.error_code || 'UNKNOWN_ERROR',
    errors: data?.errors || {},
    status: error.response?.status || 500,
  };
}
```

---

## Real-Time (WebSocket)

### Laravel Echo Setup

```typescript
// lib/echo.ts
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

(window as any).Pusher = Pusher;

export const echo = new Echo({
  broadcaster: 'reverb',
  key: process.env.NEXT_PUBLIC_REVERB_APP_KEY,
  wsHost: process.env.NEXT_PUBLIC_REVERB_HOST,
  wsPort: process.env.NEXT_PUBLIC_REVERB_PORT ?? 80,
  wssPort: process.env.NEXT_PUBLIC_REVERB_PORT ?? 443,
  forceTLS: (process.env.NEXT_PUBLIC_REVERB_SCHEME ?? 'https') === 'https',
  enabledTransports: ['ws', 'wss'],
});
```

### WebSocket Usage

```typescript
// hooks/useWebSocket.ts
export function useOrderUpdates(userId: string) {
  useEffect(() => {
    const channel = echo.private(`orders.${userId}`);
    channel.listen('OrderStatusUpdated', (event) => {
      toast.info(`Order ${event.order_number} is now ${event.status}`);
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    });
    return () => channel.stopListening('OrderStatusUpdated');
  }, [userId]);
}
```

---

## SEO & Performance

### Server Components for SEO

```typescript
// app/(shop)/products/[slug]/page.tsx
export async function generateMetadata({ params }): Promise<Metadata> {
  const product = await productApi.getBySlug(params.slug);
  return {
    title: product.meta_title || product.name,
    description: product.meta_description || product.short_description,
    openGraph: {
      title: product.name,
      description: product.short_description,
      images: product.images.map(img => ({ url: img.url })),
    },
  };
}
```

### Performance Optimizations

- **Image Optimization:** Next.js `<Image>` with responsive sizes, WebP/AVIF
- **Code Splitting:** Dynamic imports for heavy components (map, carousel)
- **Prefetching:** Next.js Link prefetch for navigation
- **Skeleton Loading:** Show skeleton UI while data loads
- **Infinite Scroll / Pagination:** Efficient product listing
- **Debounced Search:** Autocomplete with 300ms debounce
- **React Query Caching:** 5-minute stale time for product data
- **Lighthouse Targets:** Performance >90, Accessibility >95, SEO >95

---

## Responsive Design

### Breakpoints (Tailwind CSS 4)

```css
/* Default breakpoints */
sm: 640px    /* Mobile landscape */
md: 768px    /* Tablet */
lg: 1024px   /* Small desktop */
xl: 1280px   /* Desktop */
2xl: 1536px  /* Large desktop */
```

### Responsive Patterns

| Component | Mobile | Tablet | Desktop |
|-----------|--------|--------|---------|
| Header | Hamburger + icons | Compact nav | Full nav |
| Product Grid | 2 columns | 3 columns | 4 columns |
| Product Gallery | Swiper | Swiper + thumbs | Side gallery |
| Filters | Bottom sheet / drawer | Sidebar | Sidebar |
| Cart | Full page | Full page | Drawer |
| Checkout | Single column | Two columns | Two columns |
| Footer | Accordion | Grid | Grid |

---

## Dynamic Theming

### Theme Fetching & Application

```typescript
// providers/ThemeProvider.tsx
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { data: theme } = useQuery({
    queryKey: ['theme', 'web'],
    queryFn: () => themeApi.getConfig('web'),
    staleTime: 30 * 60 * 1000, // 30 min cache
  });

  useEffect(() => {
    if (theme) {
      const root = document.documentElement;
      root.style.setProperty('--callme-primary', theme.primary_color);
      root.style.setProperty('--callme-secondary', theme.secondary_color);
      root.style.setProperty('--callme-accent', theme.accent_color);
      root.style.setProperty('--callme-background', theme.background_color);
      root.style.setProperty('--callme-text', theme.text_color);
      root.style.setProperty('--callme-font', theme.font_family);
      root.style.setProperty('--callme-radius', theme.border_radius);
      // ... more variables
    }
  }, [theme]);

  return <>{children}</>;
}
```

---

## Map Integration

### Leaflet (Free - Default)

```typescript
// components/map/LeafletMap.tsx
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';

export function MapPicker({ onLocationSelect }: Props) {
  return (
    <MapContainer center={[0, 0]} zoom={13}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap contributors"
      />
      <LocationMarker onSelect={onLocationSelect} />
    </MapContainer>
  );
}
```

### Google Maps (Optional - Premium)

```typescript
// components/map/GoogleMap.tsx
import { GoogleMap, Marker, useLoadScript } from '@react-google-maps/api';

export function GoogleMapPicker({ onLocationSelect }: Props) {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY!,
  });
  // ... Google Maps implementation
}
```

---

## Localization (AR/EN)

### next-intl Configuration

```typescript
// i18n/routing.ts
import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['en', 'ar'],
  defaultLocale: 'en',
});
```

```typescript
// i18n/request.ts
import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;
  if (!locale || !routing.locales.includes(locale as any)) {
    locale = routing.defaultLocale;
  }
  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
```

### Middleware (Locale Detection)

```typescript
// middleware.ts
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  matcher: ['/', '/(ar|en)/:path*'],
};
```

### Locale Layout

```tsx
// app/[locale]/layout.tsx
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as any)) notFound();

  const messages = await getMessages();
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <html lang={locale} dir={dir}>
      <body>
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
```

### Translation Usage

```tsx
// Using translations in components
import { useTranslations } from 'next-intl';

export function ProductCard({ product }: Props) {
  const t = useTranslations('product');
  return (
    <div>
      <h3>{product.name}</h3>
      <button>{t('addToCart')}</button>
      <span>{t('price', { value: product.price })}</span>
    </div>
  );
}
```

### Message Files

```json
// messages/en.json
{
  "common": {
    "home": "Home",
    "cart": "Cart",
    "search": "Search products...",
    "loading": "Loading...",
    "noResults": "No results found",
    "seeAll": "See All",
    "viewAll": "View All",
    "back": "Back",
    "next": "Next",
    "close": "Close",
    "cancel": "Cancel",
    "confirm": "Confirm",
    "save": "Save",
    "delete": "Delete",
    "edit": "Edit",
    "apply": "Apply",
    "clear": "Clear",
    "retry": "Retry",
    "yes": "Yes",
    "no": "No",
    "share": "Share",
    "copyLink": "Copy Link",
    "copiedToClipboard": "Copied to clipboard",
    "moreInfo": "More Info",
    "showMore": "Show More",
    "showLess": "Show Less"
  },
  "nav": {
    "home": "Home",
    "categories": "Categories",
    "brands": "Brands",
    "collections": "Collections",
    "cart": "Cart",
    "wishlist": "Wishlist",
    "account": "Account",
    "orders": "Orders",
    "profile": "Profile",
    "settings": "Settings",
    "logout": "Logout",
    "login": "Login",
    "register": "Register"
  },
  "auth": {
    "login": "Login",
    "register": "Create Account",
    "logout": "Logout",
    "email": "Email Address",
    "password": "Password",
    "confirmPassword": "Confirm Password",
    "forgotPassword": "Forgot Password?",
    "resetPassword": "Reset Password",
    "fullName": "Full Name",
    "phone": "Phone Number",
    "enterOtp": "Enter Verification Code",
    "otpSent": "Verification code sent to {email}",
    "loginSuccess": "Welcome back!",
    "registerSuccess": "Account created successfully!",
    "logoutConfirm": "Are you sure you want to logout?",
    "noAccount": "Don't have an account?",
    "hasAccount": "Already have an account?",
    "agreeTerms": "I agree to the Terms & Conditions",
    "rememberMe": "Remember me",
    "orContinueWith": "Or continue with"
  },
  "home": {
    "heroTitle": "Welcome to Call Me",
    "heroSubtitle": "Discover amazing products",
    "featuredProducts": "Featured Products",
    "newArrivals": "New Arrivals",
    "bestSellers": "Best Sellers",
    "specialOffers": "Special Offers",
    "shopByCategory": "Shop by Category",
    "shopByBrand": "Shop by Brand",
    "trendingNow": "Trending Now",
    "dealOfTheDay": "Deal of the Day",
    "newsletter": "Newsletter",
    "newsletterHint": "Enter your email for updates",
    "subscribe": "Subscribe",
    "subscribeSuccess": "Subscribed successfully!"
  },
  "product": {
    "addToCart": "Add to Cart",
    "addedToCart": "Added to cart!",
    "outOfStock": "Out of Stock",
    "inStock": "In Stock",
    "lowStock": "Only {count} left",
    "price": "Price",
    "quantity": "Quantity",
    "description": "Description",
    "specifications": "Specifications",
    "relatedProducts": "Related Products",
    "reviews": "{count, plural, =0 {No reviews} one {# review} other {# reviews}}",
    "selectColor": "Select Color",
    "selectSize": "Select Size",
    "selectVariant": "Select {variant}",
    "shareProduct": "Share this product",
    "addToWishlist": "Add to Wishlist",
    "removeFromWishlist": "Remove from Wishlist",
    "addedToWishlist": "Added to wishlist",
    "removedFromWishlist": "Removed from wishlist",
    "quickView": "Quick View",
    "productNotFound": "Product not found",
    "viewDetails": "View Details",
    "compareProducts": "Compare"
  },
  "search": {
    "placeholder": "Search products...",
    "results": "Search Results",
    "resultsFor": "Results for \"{query}\"",
    "noResults": "No results found for \"{query}\"",
    "suggestions": "Suggestions",
    "recentSearches": "Recent Searches",
    "clearHistory": "Clear History",
    "resultsCount": "{count, plural, =0 {No results} one {# result} other {# results}}"
  },
  "filter": {
    "filters": "Filters",
    "sortBy": "Sort By",
    "priceRange": "Price Range",
    "minPrice": "Min",
    "maxPrice": "Max",
    "brands": "Brands",
    "categories": "Categories",
    "rating": "Rating",
    "inStockOnly": "In Stock Only",
    "clearAll": "Clear All",
    "applyFilters": "Apply Filters",
    "sortNewest": "Newest",
    "sortPriceLow": "Price: Low to High",
    "sortPriceHigh": "Price: High to Low",
    "sortPopular": "Most Popular",
    "sortRating": "Highest Rated",
    "showingResults": "Showing {from}-{to} of {total} results"
  },
  "review": {
    "writeReview": "Write a Review",
    "yourRating": "Your Rating",
    "reviewPlaceholder": "Share your experience...",
    "submitReview": "Submit Review",
    "reviewSubmitted": "Review submitted!",
    "allReviews": "All Reviews",
    "averageRating": "Average Rating",
    "addPhotos": "Add Photos",
    "maxPhotos": "Maximum {count} photos",
    "ratingRequired": "Please select a rating",
    "helpful": "Helpful ({count})",
    "verified": "Verified Purchase"
  },
  "cart": {
    "title": "Shopping Cart",
    "empty": "Your cart is empty",
    "startShopping": "Start Shopping",
    "itemCount": "{count, plural, =0 {Empty} one {# item} other {# items}}",
    "removeItem": "Remove",
    "removeConfirm": "Remove {product} from cart?",
    "subtotal": "Subtotal",
    "discount": "Discount",
    "shipping": "Shipping",
    "tax": "Tax",
    "total": "Total",
    "couponCode": "Coupon Code",
    "enterCoupon": "Enter coupon code",
    "applyCoupon": "Apply",
    "removeCoupon": "Remove",
    "couponApplied": "Coupon applied: {code}",
    "invalidCoupon": "Invalid coupon code",
    "freeShipping": "Free Shipping",
    "estimatedDelivery": "Estimated Delivery",
    "moveToWishlist": "Move to Wishlist",
    "proceedToCheckout": "Proceed to Checkout",
    "continueShopping": "Continue Shopping",
    "updateCart": "Update Cart"
  },
  "checkout": {
    "title": "Checkout",
    "shippingAddress": "Shipping Address",
    "selectAddress": "Select Delivery Address",
    "addNewAddress": "Add New Address",
    "editAddress": "Edit Address",
    "deleteAddress": "Delete Address",
    "setDefault": "Set as Default",
    "defaultLabel": "Default",
    "addressLabel": "Label (Home, Work...)",
    "street": "Street Address",
    "city": "City",
    "area": "Area / District",
    "building": "Building",
    "floor": "Floor",
    "deliveryNotes": "Delivery Notes (optional)",
    "pickOnMap": "Pick on Map",
    "confirmLocation": "Confirm Location",
    "shippingMethod": "Shipping Method",
    "standardShipping": "Standard Shipping",
    "expressShipping": "Express Shipping",
    "estimatedDays": "{count, plural, one {# day} other {# days}}",
    "paymentMethod": "Payment Method",
    "creditCard": "Credit / Debit Card",
    "cashOnDelivery": "Cash on Delivery",
    "orderReview": "Review Your Order",
    "placeOrder": "Place Order",
    "orderPlaced": "Order Placed!",
    "orderNumber": "Order #{number}",
    "orderConfirmation": "Your order has been placed successfully.",
    "continueShopping": "Continue Shopping",
    "viewOrder": "View Order",
    "subtotal": "Subtotal",
    "tax": "Tax",
    "total": "Total"
  },
  "orders": {
    "myOrders": "My Orders",
    "active": "Active",
    "completed": "Completed",
    "cancelled": "Cancelled",
    "orderDetails": "Order Details",
    "orderDate": "Order Date",
    "status": "Status",
    "items": "Items",
    "total": "Total",
    "trackOrder": "Track Order",
    "cancelOrder": "Cancel Order",
    "cancelConfirm": "Cancel this order?",
    "orderCancelled": "Order cancelled",
    "reorder": "Reorder",
    "noOrders": "No orders yet",
    "timeline": "Order Timeline",
    "statusPending": "Pending",
    "statusConfirmed": "Confirmed",
    "statusProcessing": "Processing",
    "statusShipped": "Shipped",
    "statusDelivered": "Delivered",
    "statusCancelled": "Cancelled"
  },
  "profile": {
    "myProfile": "My Profile",
    "editProfile": "Edit Profile",
    "changePhoto": "Change Photo",
    "personalInfo": "Personal Information",
    "myAddresses": "My Addresses",
    "changePassword": "Change Password",
    "currentPassword": "Current Password",
    "newPassword": "New Password",
    "profileUpdated": "Profile updated",
    "accountSettings": "Account Settings"
  },
  "wishlist": {
    "title": "My Wishlist",
    "empty": "Your wishlist is empty",
    "addToCart": "Add to Cart",
    "remove": "Remove",
    "moveToCart": "Move to Cart",
    "shareWishlist": "Share Wishlist",
    "itemCount": "{count, plural, =0 {Empty} one {# item} other {# items}}"
  },
  "notifications": {
    "title": "Notifications",
    "markAllRead": "Mark All Read",
    "empty": "No notifications",
    "orderUpdate": "Order Update",
    "promotion": "Promotion",
    "priceDrop": "Price Drop",
    "system": "System"
  },
  "settings": {
    "language": "Language",
    "english": "English",
    "arabic": "العربية",
    "darkMode": "Dark Mode",
    "currency": "Currency",
    "notificationPrefs": "Notification Preferences",
    "orderUpdates": "Order Updates",
    "promotions": "Promotions & Offers",
    "priceAlerts": "Price Drop Alerts"
  },
  "footer": {
    "aboutUs": "About Us",
    "contactUs": "Contact Us",
    "termsOfService": "Terms of Service",
    "privacyPolicy": "Privacy Policy",
    "faq": "FAQ",
    "shippingInfo": "Shipping Info",
    "returnPolicy": "Return Policy",
    "followUs": "Follow Us",
    "copyright": "© {year} Call Me. All rights reserved.",
    "paymentMethods": "Payment Methods",
    "downloadApp": "Download our App"
  },
  "error": {
    "general": "Something went wrong. Please try again.",
    "network": "No internet connection.",
    "timeout": "Request timed out.",
    "server": "Server error. Please try later.",
    "unauthorized": "Session expired. Please login again.",
    "notFound": "Page not found.",
    "404title": "Page Not Found",
    "404message": "The page you're looking for doesn't exist.",
    "500title": "Server Error",
    "500message": "Something went wrong on our end.",
    "backHome": "Back to Home"
  },
  "validation": {
    "required": "This field is required",
    "invalidEmail": "Please enter a valid email",
    "invalidPhone": "Please enter a valid phone number",
    "passwordMin": "Password must be at least 8 characters",
    "passwordMismatch": "Passwords do not match",
    "minLength": "Must be at least {count} characters",
    "maxLength": "Must be at most {count} characters"
  },
  "currency": {
    "selectCurrency": "Select Currency",
    "exchangeRate": "Exchange Rate",
    "lastUpdated": "Last updated: {date}",
    "priceIn": "Price in {currency}",
    "rateDisclaimer": "Exchange rates are approximate"
  },
  "pwa": {
    "installTitle": "Install Call Me",
    "installMessage": "Add Call Me to your home screen for a better experience",
    "install": "Install",
    "notNow": "Not Now",
    "offlineTitle": "You're Offline",
    "offlineMessage": "Some features may be limited",
    "updateAvailable": "Update Available",
    "updateNow": "Update Now"
  },
  "smartBanner": {
    "title": "Call Me App",
    "description": "Shop smarter with our mobile app",
    "openInApp": "Open in App",
    "install": "Install",
    "viewInBrowser": "Continue in Browser"
  },
  "accessibility": {
    "skipToContent": "Skip to content",
    "openMenu": "Open menu",
    "closeMenu": "Close menu",
    "openCart": "Open cart",
    "searchButton": "Search",
    "previousSlide": "Previous slide",
    "nextSlide": "Next slide",
    "imageOf": "Image {current} of {total}",
    "increaseQuantity": "Increase quantity",
    "decreaseQuantity": "Decrease quantity"
  }
}
```

```json
// messages/ar.json
{
  "common": {
    "home": "الرئيسية",
    "cart": "السلة",
    "search": "ابحث عن المنتجات...",
    "loading": "جاري التحميل...",
    "noResults": "لا توجد نتائج",
    "seeAll": "عرض الكل",
    "viewAll": "عرض الكل",
    "back": "رجوع",
    "next": "التالي",
    "close": "إغلاق",
    "cancel": "إلغاء",
    "confirm": "تأكيد",
    "save": "حفظ",
    "delete": "حذف",
    "edit": "تعديل",
    "apply": "تطبيق",
    "clear": "مسح",
    "retry": "إعادة المحاولة",
    "yes": "نعم",
    "no": "لا",
    "share": "مشاركة",
    "copyLink": "نسخ الرابط",
    "copiedToClipboard": "تم النسخ",
    "moreInfo": "مزيد من المعلومات",
    "showMore": "عرض المزيد",
    "showLess": "عرض أقل"
  },
  "nav": {
    "home": "الرئيسية",
    "categories": "الأقسام",
    "brands": "العلامات التجارية",
    "collections": "المجموعات",
    "cart": "السلة",
    "wishlist": "المفضلة",
    "account": "الحساب",
    "orders": "الطلبات",
    "profile": "الملف الشخصي",
    "settings": "الإعدادات",
    "logout": "تسجيل الخروج",
    "login": "تسجيل الدخول",
    "register": "إنشاء حساب"
  },
  "auth": {
    "login": "تسجيل الدخول",
    "register": "إنشاء حساب",
    "logout": "تسجيل الخروج",
    "email": "البريد الإلكتروني",
    "password": "كلمة المرور",
    "confirmPassword": "تأكيد كلمة المرور",
    "forgotPassword": "نسيت كلمة المرور؟",
    "resetPassword": "إعادة تعيين كلمة المرور",
    "fullName": "الاسم الكامل",
    "phone": "رقم الهاتف",
    "enterOtp": "أدخل رمز التحقق",
    "otpSent": "تم إرسال رمز التحقق إلى {email}",
    "loginSuccess": "مرحباً بعودتك!",
    "registerSuccess": "تم إنشاء الحساب بنجاح!",
    "logoutConfirm": "هل أنت متأكد من تسجيل الخروج؟",
    "noAccount": "ليس لديك حساب؟",
    "hasAccount": "لديك حساب بالفعل؟",
    "agreeTerms": "أوافق على الشروط والأحكام",
    "rememberMe": "تذكرني",
    "orContinueWith": "أو تابع مع"
  },
  "home": {
    "heroTitle": "مرحباً بك في كول مي",
    "heroSubtitle": "اكتشف منتجات مذهلة",
    "featuredProducts": "منتجات مميزة",
    "newArrivals": "وصل حديثاً",
    "bestSellers": "الأكثر مبيعاً",
    "specialOffers": "عروض خاصة",
    "shopByCategory": "تسوق حسب القسم",
    "shopByBrand": "تسوق حسب العلامة التجارية",
    "trendingNow": "رائج الآن",
    "dealOfTheDay": "عرض اليوم",
    "newsletter": "النشرة البريدية",
    "newsletterHint": "أدخل بريدك الإلكتروني للتحديثات",
    "subscribe": "اشترك",
    "subscribeSuccess": "تم الاشتراك بنجاح!"
  },
  "product": {
    "addToCart": "أضف إلى السلة",
    "addedToCart": "تمت الإضافة إلى السلة!",
    "outOfStock": "نفد من المخزون",
    "inStock": "متوفر",
    "lowStock": "بقي {count} فقط",
    "price": "السعر",
    "quantity": "الكمية",
    "description": "الوصف",
    "specifications": "المواصفات",
    "relatedProducts": "منتجات ذات صلة",
    "reviews": "{count, plural, =0 {لا توجد تقييمات} one {تقييم واحد} two {تقييمان} few {# تقييمات} many {# تقييماً} other {# تقييم}}",
    "selectColor": "اختر اللون",
    "selectSize": "اختر المقاس",
    "selectVariant": "اختر {variant}",
    "shareProduct": "مشاركة هذا المنتج",
    "addToWishlist": "أضف إلى المفضلة",
    "removeFromWishlist": "إزالة من المفضلة",
    "addedToWishlist": "تمت الإضافة إلى المفضلة",
    "removedFromWishlist": "تمت الإزالة من المفضلة",
    "quickView": "عرض سريع",
    "productNotFound": "المنتج غير موجود",
    "viewDetails": "عرض التفاصيل",
    "compareProducts": "مقارنة"
  },
  "search": {
    "placeholder": "ابحث عن المنتجات...",
    "results": "نتائج البحث",
    "resultsFor": "نتائج البحث عن \"{query}\"",
    "noResults": "لا توجد نتائج لـ \"{query}\"",
    "suggestions": "اقتراحات",
    "recentSearches": "عمليات البحث الأخيرة",
    "clearHistory": "مسح السجل",
    "resultsCount": "{count, plural, =0 {لا توجد نتائج} one {نتيجة واحدة} two {نتيجتان} few {# نتائج} many {# نتيجة} other {# نتيجة}}"
  },
  "filter": {
    "filters": "التصفية",
    "sortBy": "ترتيب حسب",
    "priceRange": "نطاق السعر",
    "minPrice": "أقل",
    "maxPrice": "أعلى",
    "brands": "العلامات التجارية",
    "categories": "الأقسام",
    "rating": "التقييم",
    "inStockOnly": "المتوفر فقط",
    "clearAll": "مسح الكل",
    "applyFilters": "تطبيق التصفية",
    "sortNewest": "الأحدث",
    "sortPriceLow": "السعر: من الأقل للأعلى",
    "sortPriceHigh": "السعر: من الأعلى للأقل",
    "sortPopular": "الأكثر شعبية",
    "sortRating": "الأعلى تقييماً",
    "showingResults": "عرض {from}-{to} من {total} نتيجة"
  },
  "review": {
    "writeReview": "اكتب تقييماً",
    "yourRating": "تقييمك",
    "reviewPlaceholder": "شاركنا تجربتك...",
    "submitReview": "إرسال التقييم",
    "reviewSubmitted": "تم إرسال التقييم!",
    "allReviews": "جميع التقييمات",
    "averageRating": "متوسط التقييم",
    "addPhotos": "إضافة صور",
    "maxPhotos": "الحد الأقصى {count} صور",
    "ratingRequired": "يرجى اختيار تقييم",
    "helpful": "مفيد ({count})",
    "verified": "شراء موثق"
  },
  "cart": {
    "title": "سلة التسوق",
    "empty": "سلة التسوق فارغة",
    "startShopping": "ابدأ التسوق",
    "itemCount": "{count, plural, =0 {فارغة} one {عنصر واحد} two {عنصران} few {# عناصر} many {# عنصراً} other {# عنصر}}",
    "removeItem": "إزالة",
    "removeConfirm": "إزالة {product} من السلة؟",
    "subtotal": "المجموع الفرعي",
    "discount": "الخصم",
    "shipping": "الشحن",
    "tax": "الضريبة",
    "total": "الإجمالي",
    "couponCode": "رمز الكوبون",
    "enterCoupon": "أدخل رمز الكوبون",
    "applyCoupon": "تطبيق",
    "removeCoupon": "إزالة",
    "couponApplied": "تم تطبيق الكوبون: {code}",
    "invalidCoupon": "رمز كوبون غير صالح",
    "freeShipping": "شحن مجاني",
    "estimatedDelivery": "التوصيل المتوقع",
    "moveToWishlist": "نقل إلى المفضلة",
    "proceedToCheckout": "إتمام الشراء",
    "continueShopping": "متابعة التسوق",
    "updateCart": "تحديث السلة"
  },
  "checkout": {
    "title": "إتمام الطلب",
    "shippingAddress": "عنوان الشحن",
    "selectAddress": "اختر عنوان التوصيل",
    "addNewAddress": "إضافة عنوان جديد",
    "editAddress": "تعديل العنوان",
    "deleteAddress": "حذف العنوان",
    "setDefault": "تعيين كافتراضي",
    "defaultLabel": "افتراضي",
    "addressLabel": "التسمية (المنزل، العمل...)",
    "street": "الشارع",
    "city": "المدينة",
    "area": "المنطقة / الحي",
    "building": "البناء",
    "floor": "الطابق",
    "deliveryNotes": "ملاحظات التوصيل (اختياري)",
    "pickOnMap": "اختر على الخريطة",
    "confirmLocation": "تأكيد الموقع",
    "shippingMethod": "طريقة الشحن",
    "standardShipping": "شحن عادي",
    "expressShipping": "شحن سريع",
    "estimatedDays": "{count, plural, one {يوم واحد} two {يومان} few {# أيام} many {# يوماً} other {# يوم}}",
    "paymentMethod": "طريقة الدفع",
    "creditCard": "بطاقة ائتمان / خصم",
    "cashOnDelivery": "الدفع عند الاستلام",
    "orderReview": "مراجعة الطلب",
    "placeOrder": "تأكيد الطلب",
    "orderPlaced": "تم تأكيد الطلب!",
    "orderNumber": "طلب #{number}",
    "orderConfirmation": "تم تقديم طلبك بنجاح.",
    "continueShopping": "متابعة التسوق",
    "viewOrder": "عرض الطلب",
    "subtotal": "المجموع الفرعي",
    "tax": "الضريبة",
    "total": "الإجمالي"
  },
  "orders": {
    "myOrders": "طلباتي",
    "active": "نشطة",
    "completed": "مكتملة",
    "cancelled": "ملغية",
    "orderDetails": "تفاصيل الطلب",
    "orderDate": "تاريخ الطلب",
    "status": "الحالة",
    "items": "المنتجات",
    "total": "الإجمالي",
    "trackOrder": "تتبع الطلب",
    "cancelOrder": "إلغاء الطلب",
    "cancelConfirm": "إلغاء هذا الطلب؟",
    "orderCancelled": "تم إلغاء الطلب",
    "reorder": "إعادة الطلب",
    "noOrders": "لا توجد طلبات بعد",
    "timeline": "مراحل الطلب",
    "statusPending": "قيد الانتظار",
    "statusConfirmed": "تم التأكيد",
    "statusProcessing": "قيد التجهيز",
    "statusShipped": "تم الشحن",
    "statusDelivered": "تم التسليم",
    "statusCancelled": "ملغي"
  },
  "profile": {
    "myProfile": "ملفي الشخصي",
    "editProfile": "تعديل الملف الشخصي",
    "changePhoto": "تغيير الصورة",
    "personalInfo": "المعلومات الشخصية",
    "myAddresses": "عناويني",
    "changePassword": "تغيير كلمة المرور",
    "currentPassword": "كلمة المرور الحالية",
    "newPassword": "كلمة المرور الجديدة",
    "profileUpdated": "تم تحديث الملف الشخصي",
    "accountSettings": "إعدادات الحساب"
  },
  "wishlist": {
    "title": "المفضلة",
    "empty": "قائمة المفضلة فارغة",
    "addToCart": "أضف إلى السلة",
    "remove": "إزالة",
    "moveToCart": "نقل إلى السلة",
    "shareWishlist": "مشاركة المفضلة",
    "itemCount": "{count, plural, =0 {فارغة} one {عنصر واحد} two {عنصران} few {# عناصر} many {# عنصراً} other {# عنصر}}"
  },
  "notifications": {
    "title": "الإشعارات",
    "markAllRead": "تحديد الكل كمقروء",
    "empty": "لا توجد إشعارات",
    "orderUpdate": "تحديث طلب",
    "promotion": "عرض ترويجي",
    "priceDrop": "انخفاض سعر",
    "system": "النظام"
  },
  "settings": {
    "language": "اللغة",
    "english": "English",
    "arabic": "العربية",
    "darkMode": "الوضع الداكن",
    "currency": "العملة",
    "notificationPrefs": "إعدادات الإشعارات",
    "orderUpdates": "تحديثات الطلبات",
    "promotions": "العروض والتخفيضات",
    "priceAlerts": "تنبيهات انخفاض الأسعار"
  },
  "footer": {
    "aboutUs": "من نحن",
    "contactUs": "تواصل معنا",
    "termsOfService": "شروط الخدمة",
    "privacyPolicy": "سياسة الخصوصية",
    "faq": "الأسئلة الشائعة",
    "shippingInfo": "معلومات الشحن",
    "returnPolicy": "سياسة الإرجاع",
    "followUs": "تابعنا",
    "copyright": "© {year} كول مي. جميع الحقوق محفوظة.",
    "paymentMethods": "طرق الدفع",
    "downloadApp": "حمّل تطبيقنا"
  },
  "error": {
    "general": "حدث خطأ ما. يرجى المحاولة مرة أخرى.",
    "network": "لا يوجد اتصال بالإنترنت.",
    "timeout": "انتهت مهلة الطلب.",
    "server": "خطأ في الخادم. يرجى المحاولة لاحقاً.",
    "unauthorized": "انتهت الجلسة. يرجى تسجيل الدخول مرة أخرى.",
    "notFound": "الصفحة غير موجودة.",
    "404title": "الصفحة غير موجودة",
    "404message": "الصفحة التي تبحث عنها غير موجودة.",
    "500title": "خطأ في الخادم",
    "500message": "حدث خطأ من جانبنا.",
    "backHome": "العودة للرئيسية"
  },
  "validation": {
    "required": "هذا الحقل مطلوب",
    "invalidEmail": "يرجى إدخال بريد إلكتروني صحيح",
    "invalidPhone": "يرجى إدخال رقم هاتف صحيح",
    "passwordMin": "يجب أن تكون كلمة المرور 8 أحرف على الأقل",
    "passwordMismatch": "كلمتا المرور غير متطابقتين",
    "minLength": "يجب أن يكون {count} أحرف على الأقل",
    "maxLength": "يجب ألا يتجاوز {count} حرفاً"
  },
  "currency": {
    "selectCurrency": "اختر العملة",
    "exchangeRate": "سعر الصرف",
    "lastUpdated": "آخر تحديث: {date}",
    "priceIn": "السعر بعملة {currency}",
    "rateDisclaimer": "أسعار الصرف تقريبية"
  },
  "pwa": {
    "installTitle": "تثبيت كول مي",
    "installMessage": "أضف كول مي إلى شاشتك الرئيسية لتجربة أفضل",
    "install": "تثبيت",
    "notNow": "ليس الآن",
    "offlineTitle": "أنت غير متصل",
    "offlineMessage": "بعض الميزات قد تكون محدودة",
    "updateAvailable": "يتوفر تحديث",
    "updateNow": "حدّث الآن"
  },
  "smartBanner": {
    "title": "تطبيق كول مي",
    "description": "تسوق بذكاء مع تطبيقنا",
    "openInApp": "فتح في التطبيق",
    "install": "تثبيت",
    "viewInBrowser": "متابعة في المتصفح"
  },
  "accessibility": {
    "skipToContent": "تخطي إلى المحتوى",
    "openMenu": "فتح القائمة",
    "closeMenu": "إغلاق القائمة",
    "openCart": "فتح السلة",
    "searchButton": "بحث",
    "previousSlide": "الشريحة السابقة",
    "nextSlide": "الشريحة التالية",
    "imageOf": "صورة {current} من {total}",
    "increaseQuantity": "زيادة الكمية",
    "decreaseQuantity": "تقليل الكمية"
  }
}
```

### RTL Support (Tailwind CSS 4)

Tailwind CSS 4 includes native RTL support via the `rtl:` variant. Use logical properties:

```tsx
{/* Physical → Logical property mapping for RTL */}
<div className="ms-4 me-2 ps-3 pe-3">
  {/* ms = margin-inline-start, me = margin-inline-end */}
  {/* ps = padding-inline-start, pe = padding-inline-end */}
</div>

{/* Use rtl: variant for direction-specific overrides */}
<div className="text-left rtl:text-right">
  <span className="float-left rtl:float-right">Icon</span>
</div>
```

### Language Switcher Component

```tsx
// components/LanguageSwitcher.tsx
'use client';
import { useRouter, usePathname } from 'next/navigation';
import { useLocale } from 'next-intl';

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const switchLocale = (newLocale: string) => {
    const path = pathname.replace(`/${locale}`, `/${newLocale}`);
    router.push(path);
  };

  return (
    <button onClick={() => switchLocale(locale === 'en' ? 'ar' : 'en')}>
      {locale === 'en' ? 'العربية' : 'English'}
    </button>
  );
}
```

### Feature Toggle Hook

```tsx
// hooks/useFeature.ts
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export function useFeatures() {
  return useQuery({
    queryKey: ['features'],
    queryFn: () => api.get('/features', { params: { app: 'web' } }),
    staleTime: 5 * 60 * 1000,
  });
}

export function useFeature(key: string): boolean {
  const { data } = useFeatures();
  return data?.data?.find((f: any) => f.key === key)?.is_enabled ?? false;
}

// Usage in components:
// const showWishlist = useFeature('wishlist');
// const showTaxes = useFeature('taxes');
// {showWishlist && <WishlistButton productId={id} />}
// {showTaxes && <TaxLine amount={taxAmount} />}
```

### Currency Hook & Formatter

```tsx
// hooks/useCurrency.ts
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useLocale } from 'next-intl';

interface Currency {
  code: string;
  symbol: string;
  name: string;
  decimal_digits: number;
  position: 'before' | 'after';
  thousands_separator: string;
  decimal_separator: string;
  space_between: boolean;
}

export function useCurrencies() {
  return useQuery({
    queryKey: ['currencies'],
    queryFn: () => api.get<Currency[]>('/currencies'),
    staleTime: 10 * 60 * 1000,
  });
}

export function useCurrencyRates(base?: string) {
  return useQuery({
    queryKey: ['currency-rates', base],
    queryFn: () => api.get('/currencies/rates', { params: { base } }),
    staleTime: 5 * 60 * 1000,
  });
}

export function useConvert(from: string, to: string, amount: number) {
  return useQuery({
    queryKey: ['convert', from, to, amount],
    queryFn: () => api.get('/currencies/convert', {
      params: { from, to, amount },
    }),
    enabled: amount > 0 && from !== to,
  });
}

/**
 * Format a price according to currency rules.
 * Handles symbol position, decimal digits, separators.
 */
export function formatPrice(amount: number, currency: Currency, locale: string): string {
  // Use Intl.NumberFormat for locale-aware formatting
  const formatted = new Intl.NumberFormat(locale === 'ar' ? 'ar-SY' : 'en-US', {
    minimumFractionDigits: currency.decimal_digits,
    maximumFractionDigits: currency.decimal_digits,
  }).format(amount);

  const space = currency.space_between ? ' ' : '';

  return currency.position === 'before'
    ? `${currency.symbol}${space}${formatted}`
    : `${formatted}${space}${currency.symbol}`;
}

// Usage:
// const { data: currencies } = useCurrencies();
// const syr = currencies?.data?.find(c => c.code === 'SYR');
// formatPrice(1450000, syr, 'ar') → "١٬٤٥٠٬٠٠٠ ل.س"
// formatPrice(100, usd, 'en')     → "$100.00"
```

### Currency Selector Component

```tsx
// components/CurrencySelector.tsx
'use client';
import { useCurrencies } from '@/hooks/useCurrency';
import { useStore } from '@/stores/app';

export function CurrencySelector() {
  const { data } = useCurrencies();
  const { displayCurrency, setDisplayCurrency } = useStore();

  return (
    <select
      value={displayCurrency}
      onChange={(e) => setDisplayCurrency(e.target.value)}
    >
      {data?.data?.map((c) => (
        <option key={c.code} value={c.code}>
          {c.symbol} {c.code}
        </option>
      ))}
    </select>
  );
}
```

### Price Display Component

```tsx
// components/PriceDisplay.tsx
import { useStore } from '@/stores/app';
import { useCurrencyRates, formatPrice, useCurrencies } from '@/hooks/useCurrency';
import { useLocale } from 'next-intl';

interface PriceDisplayProps {
  amount: number;          // price in base currency (USD)
  showOriginal?: boolean;  // show "$100 ≈ 1,450,000 ل.س"
}

export function PriceDisplay({ amount, showOriginal = false }: PriceDisplayProps) {
  const locale = useLocale();
  const { displayCurrency } = useStore();
  const { data: rates } = useCurrencyRates();
  const { data: currencies } = useCurrencies();

  const baseCurrency = currencies?.data?.find((c) => c.code === 'USD');
  const targetCurrency = currencies?.data?.find((c) => c.code === displayCurrency);

  if (!targetCurrency || !baseCurrency) return null;

  const convertedAmount = displayCurrency === 'USD'
    ? amount
    : amount * (rates?.data?.rates?.[displayCurrency]?.rate ?? 1);

  return (
    <span>
      <span className="font-semibold">
        {formatPrice(convertedAmount, targetCurrency, locale)}
      </span>
      {showOriginal && displayCurrency !== 'USD' && (
        <span className="text-sm text-muted-foreground ms-1">
          ({formatPrice(amount, baseCurrency, locale)})
        </span>
      )}
    </span>
  );
}
```

---

## Currency Display

### Display Currency State

The user’s preferred display currency is stored in Zustand and persisted to localStorage:

```typescript
// stores/app.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
  displayCurrency: string;
  setDisplayCurrency: (code: string) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      displayCurrency: 'USD',
      setDisplayCurrency: (code) => set({ displayCurrency: code }),
    }),
    { name: 'app-store' }
  )
);
```

### Currency Display Best Practices

1. **All prices stored in base currency (USD)** in the database
2. **Convert on the client** using cached exchange rates from `GET /currencies/rates`
3. **`<PriceDisplay>` component** used everywhere a price appears
4. **Currency selector** in header/footer lets users switch display currency
5. **At checkout:** final conversion uses server-side rate for accuracy; the locked rate is shown to the user
6. **SYR-specific:** 0 decimal digits, symbol after amount, Arabic numeral formatting in AR locale

---

## Smart App Banner & Deep Links

### Overview

When a user visits the Call Me web store from a mobile browser:
1. **iOS Safari:** Native Smart App Banner appears via `<meta>` tag → links to App Store
2. **Android/other:** Custom smart banner component → links to Play Store or opens app via App Link
3. **App installed:** Clicking the banner opens the current page directly in the native app

### iOS Smart App Banner (Meta Tag)

```tsx
// app/[locale]/layout.tsx — add to <head>
<meta
  name="apple-itunes-app"
  content="app-id=YOUR_APP_ID, app-argument={currentUrl}"
/>
```

**Notes:**
- `app-id`: Your App Store ID (numeric)
- `app-argument`: The current page URL — passed to the app as a deep link
- Safari automatically shows the banner only on iOS devices
- If the app is installed, the banner shows "Open" instead of download price

### Custom Smart Banner Component (Android + Fallback)

```tsx
// components/SmartAppBanner.tsx
'use client';
import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';

interface SmartAppBannerProps {
  appStoreUrl: string;       // iOS App Store URL
  playStoreUrl: string;      // Google Play Store URL
  appScheme: string;         // e.g., "callme://"
}

export function SmartAppBanner({ appStoreUrl, playStoreUrl, appScheme }: SmartAppBannerProps) {
  const t = useTranslations('smartBanner');
  const pathname = usePathname();
  const [dismissed, setDismissed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent;
    const mobile = /iPhone|iPad|iPod|Android/i.test(ua);
    const ios = /iPhone|iPad|iPod/i.test(ua);
    setIsMobile(mobile);
    setIsIOS(ios);
    setDismissed(sessionStorage.getItem('smart-banner-dismissed') === 'true');
  }, []);

  if (!isMobile || dismissed || isIOS) return null; // iOS uses native meta tag

  const handleDismiss = () => {
    setDismissed(true);
    sessionStorage.setItem('smart-banner-dismissed', 'true');
  };

  const handleOpen = () => {
    // Try to open in app first, fallback to store
    const appUrl = `${appScheme}open${pathname}`;
    const storeUrl = playStoreUrl;
    
    // Attempt app link, fallback to store after timeout
    const timer = setTimeout(() => {
      window.location.href = storeUrl;
    }, 1500);
    
    window.location.href = appUrl;
    
    window.addEventListener('blur', () => clearTimeout(timer), { once: true });
  };

  return (
    <div className="fixed top-0 inset-x-0 z-50 bg-background border-b shadow-sm p-3">
      <div className="flex items-center gap-3 max-w-screen-xl mx-auto">
        <img src="/icons/icon-48x48.png" alt="Call Me" className="w-10 h-10 rounded-lg" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate">{t('title')}</p>
          <p className="text-xs text-muted-foreground truncate">{t('description')}</p>
        </div>
        <button
          onClick={handleOpen}
          className="shrink-0 bg-primary text-primary-foreground px-4 py-1.5 rounded-full text-sm font-medium"
        >
          {t('openInApp')}
        </button>
        <button onClick={handleDismiss} className="shrink-0 text-muted-foreground" aria-label="Close">
          ✕
        </button>
      </div>
    </div>
  );
}
```

### Deep Link Integration

The web app generates App Links / Universal Links for every product, category, and order page:

```tsx
// lib/deepLink.ts
export function getAppDeepLink(path: string): string {
  // The app handles these paths via Universal Links / App Links
  // No special transformation needed — same URL works for both web and app
  return `https://callme.com${path}`;
}

// For intent-based fallback (Android)
export function getIntentUrl(path: string): string {
  return `intent://${path}#Intent;scheme=https;package=com.callme.app;S.browser_fallback_url=https://callme.com${path};end`;
}
```

### Server-Side: Well-Known Files

The web app (or Nginx) must serve these at the domain root:

| File | Purpose | Content-Type |
|------|---------|-------------|
| `/.well-known/assetlinks.json` | Android App Links verification | `application/json` |
| `/.well-known/apple-app-site-association` | iOS Universal Links verification | `application/json` |

See [08-MOBILE-APP.md → Deep Linking & App Links](#) for the full file contents.

### Deep Link Routes

| Web Page | Deep Link URL | App Target |
|----------|--------------|------------|
| Product Detail | `callme.com/products/{slug}` | Product screen (resolves slug→ID) |
| Category | `callme.com/categories/{slug}` | Category products |
| Brand | `callme.com/brands/{slug}` | Brand products |
| Collection | `callme.com/collections/{slug}` | Collection screen |
| Cart | `callme.com/cart` | Cart screen |
| Order Detail | `callme.com/orders/{id}` | Order detail screen |
| Wishlist | `callme.com/wishlist` | Wishlist screen |
| Search | `callme.com/search?q={query}` | Search results |

---

## Implementation Tasks

### Phase 1: Foundation

- [ ] Create Next.js 16 project: `npx create-next-app@latest callme-front --typescript --tailwind --eslint --app --src-dir=false`
- [ ] Configure TypeScript strict mode in `tsconfig.json` (`strict: true`, `noUncheckedIndexedAccess: true`)
- [ ] Setup ESLint flat config (`eslint.config.mjs`) + Prettier with Tailwind plugin
- [ ] Create folder structure: `app/[locale]/`, `components/`, `hooks/`, `lib/`, `stores/`, `types/`, `messages/`
- [ ] Create API client (`lib/api.ts`): Axios instance with `baseURL`, request/response interceptors
- [ ] Implement auth interceptor: attach `Authorization: Bearer <token>` from cookie, auto-refresh on 401
- [ ] Auth pages: `/login` (email, password, remember me, forgot password link), `/register` (name, email, phone, password, confirm, terms checkbox)
- [ ] Auth middleware (`middleware.ts`): protect `/orders`, `/profile`, `/wishlist`, `/checkout` routes — redirect to `/login?redirect=`
- [ ] Token storage: `httpOnly` cookie for access token, refresh token rotation
- [ ] Header component: logo, search bar with autocomplete, nav links, cart icon with badge count, user dropdown (login/register or profile/logout), language switcher, currency selector
- [ ] Footer component: 4-column grid (About, Customer Service, Quick Links, Contact), newsletter input, social icons, payment method logos
- [ ] Mobile navigation: hamburger menu → slide-out drawer with nav links, search, account
- [ ] Setup `TanStack Query` provider in root layout with `staleTime: 5 * 60 * 1000`, `gcTime: 10 * 60 * 1000`
- [ ] Setup Zustand stores: `useAuthStore` (user, tokens), `useCartStore` (items, total), `useAppStore` (displayCurrency, theme)
- [ ] Build common UI components:
  - `Button` (primary, secondary, outline, ghost, destructive, loading spinner, disabled state, icon-only)
  - `Input` (text, email, password with toggle, number, TextArea, with label + error message)
  - `Modal` (overlay, close button, title, body, footer actions, trap focus)
  - `Select`, `Checkbox`, `RadioGroup`, `Switch`, `Badge`, `Tooltip`
  - `Breadcrumbs` (auto-generated from route segments)
  - `Pagination` (page numbers, prev/next, items-per-page selector)
  - `StarRating` (display + interactive input, half-star support)
- [ ] Error boundary component: catches render errors, shows fallback UI with "Retry" button
- [ ] Error pages: `app/not-found.tsx` (404 illustration + "Back to Home"), `app/error.tsx` (500 with retry)
- [ ] Skeleton loading components: `ProductCardSkeleton`, `ProductDetailSkeleton`, `CartItemSkeleton`, `OrderCardSkeleton`, `TableSkeleton`
- [ ] Toast notification system: `sonner` library — success (green), error (red), info (blue), warning (yellow)
- [ ] PWA: `manifest.json` (name, icons 192+512, theme color, start_url), service worker registration
- [ ] Dockerfile: multi-stage build (deps → build → runner with `node:22-alpine`), port 3000
- [ ] Docker Compose service: `callme-front` with `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_WS_URL` env vars
- [ ] Environment variables: `.env.local` template with all `NEXT_PUBLIC_` vars documented
- [ ] **Tests:**
  - [ ] Unit (Vitest): API client interceptor — attaches auth header, refreshes on 401, retries request
  - [ ] Unit: Zustand stores — auth store login/logout, cart store add/remove/clear
  - [ ] Component (React Testing Library): Button — renders all variants, shows spinner when loading, disabled state
  - [ ] Component: Input — renders label, shows error message, password toggle works
  - [ ] Component: Modal — opens/closes, traps focus, closes on Escape key
  - [ ] Component: Header — renders logo, nav links, cart badge shows count
  - [ ] Component: Footer — renders all columns, newsletter input submits
  - [ ] Component: Breadcrumbs — renders from route path, each segment is a link
  - [ ] E2E (Playwright): Login page — fill form, submit, redirected to home, token stored
  - [ ] E2E: Register page — fill form, shows validation errors, successful registration
  - [ ] Accessibility: test Button, Input, Modal with `axe-core`

### Phase 2: Product Catalog

- [ ] Home page layout: `CustomScrollView`-like structure with sections
  - Hero slider: `swiper` or `embla-carousel` with auto-play (5s), dots + arrows, lazy-loaded images
  - Promotional banners: 2-column grid of clickable banner images with link
  - "Featured Products" horizontal scroll: `<ProductCard>` × 10, "See All" link → `/products?featured=true`
  - "Shop by Category" grid: 6 category icons with name, link → `/categories/{slug}`
  - "New Arrivals" 4-column product grid (first 8), "See All" link
  - "Best Sellers" horizontal scroll
  - "Shop by Brand" logo carousel
  - Newsletter section: email input + subscribe button → `POST /newsletter`
- [ ] Product listing page (`/products`): `GridView` of `<ProductCard>`, 4 cols on desktop / 2 on mobile
- [ ] Product filters sidebar (desktop) / filter drawer (mobile):
  - Price range: dual-thumb slider + min/max inputs
  - Category checkboxes (from API)
  - Brand checkboxes (from API)
  - Rating filter (1-5 stars)
  - In-stock toggle
  - All filters synced to URL search params (`?minPrice=10&maxPrice=100&brands=apple,samsung`)
- [ ] Product sorting dropdown: newest, price low-high, price high-low, popular, highest rated — synced to URL `?sort=price_asc`
- [ ] Search: `Command` palette (`cmdk`) with debounced input (300ms) → `GET /products/search?q=`, shows top 5 suggestions + "See all results" link
- [ ] Product detail page (`/products/[slug]`):
  - Image gallery: thumbnail strip + main image (`next/image` with zoom on hover)
  - Product info: title, brand, rating stars, review count link, price (`<PriceDisplay>`), discount percentage badge
  - Variant selector: color swatches (circular with image/color), size chips, updates price + stock
  - Quantity stepper: -/+/input, max = stock
  - "Add to Cart" button (full-width on mobile, loading state, disabled if out of stock)
  - "Add to Wishlist" heart button (toggle, optimistic)
  - Tabs: Description (rich HTML), Specifications (key-value table), Reviews
  - Related products section (4 cards)
  - "Share" button: native Web Share API or copy link fallback
- [ ] Product quick view modal: triggered from product card "Quick View" button — image, title, price, variants, add to cart — without navigating
- [ ] Category page (`/categories/[slug]`): category header (image + description) + product grid with filters
- [ ] Brand page (`/brands/[slug]`): brand hero (logo + banner) + product grid
- [ ] Collection page (`/collections/[slug]`): collection banner + curated product list
- [ ] Review section: average rating display, rating distribution bars, paginated review cards (author, date, stars, text, images)
- [ ] Review form: star selector (click/hover), text area, image upload (max 5), submit → `POST /reviews` (authenticated only)
- [ ] Breadcrumbs on all pages: Home > Category > Product
- [ ] **Tests:**
  - [ ] Unit: Product listing data fetching — mock API, verify correct params (page, filters, sort)
  - [ ] Unit: Filter URL sync — changing filter updates URL, loading page with filter URL pre-selects filter
  - [ ] Component: ProductCard — renders image, title, price, rating; click navigates; quick view opens modal
  - [ ] Component: Filter sidebar — checkboxes toggle, price range slider works, "Clear All" resets
  - [ ] Component: Image gallery — thumbnail click changes main image, zoom on hover
  - [ ] Component: Variant selector — color click updates, out-of-stock grayed, price changes per variant
  - [ ] Component: Review form — star required, submit disabled without rating, image upload works
  - [ ] Component: Search — debounced, shows suggestions, "See all" link navigates
  - [ ] E2E: Home → click category → filter by brand → click product → add to cart
  - [ ] E2E: Search flow — type query → click suggestion → product detail page loads
  - [ ] SEO: Product detail page has correct meta title, description, og:image, JSON-LD `Product` schema

### Phase 3: Cart & Checkout

- [ ] Cart page/drawer: slide-out drawer on desktop (triggered by header cart icon), full page on mobile
- [ ] Cart item component: product image (80×80), title (2 lines), variant info, `<PriceDisplay>`, quantity stepper, remove button (with confirmation), "Move to Wishlist" link
- [ ] Add to cart: `POST /cart/items` with `{product_id, variant_id, quantity}`, TanStack Query mutation with optimistic update
- [ ] Cart summary section: subtotal, discount (if coupon applied), shipping estimate ("Calculated at checkout"), tax (if applicable), total — all using `<PriceDisplay>`
- [ ] Coupon code: text input + "Apply" button → `POST /cart/coupon` → success chip with code + "×" remove, or error toast
- [ ] Empty cart state: illustration + "Your cart is empty" message + "Start Shopping" CTA button
- [ ] Checkout page (`/checkout`): multi-step wizard (visual step indicator at top):
  1. **Shipping Address**: radio list of saved addresses (fetched from `GET /addresses`) + "Add New Address" expandable form
  2. **Shipping Method**: radio list from `GET /shipping-methods` showing name, price (`<PriceDisplay>`), estimated days
  3. **Payment Method**: radio group — "Credit Card" (Stripe Elements), "Cash on Delivery" (if feature enabled)
  4. **Review & Place**: full order summary, edit buttons per section, delivery notes textarea, "Place Order" button
- [ ] Address form: name, phone (with country code), street, city, area, building, floor, notes — all with validation
- [ ] Map picker: Leaflet map (`react-leaflet`) with draggable marker, search box for address, "Confirm Location" button → saves lat/lng
- [ ] Google Maps option: `@react-google-maps/api` for markets where Google Maps is preferred
- [ ] Stripe integration: `@stripe/react-stripe-js` + `@stripe/stripe-js` — create PaymentIntent via backend, show `PaymentElement`, handle `confirmPayment()`
- [ ] Order confirmation page (`/orders/[id]/confirmation`): animated checkmark, order number, "Your order has been placed" message, item summary, "Continue Shopping" + "View Order" buttons
- [ ] Cart persistence: Zustand `persist` middleware → localStorage, sync with server cart on login
- [ ] **Tests:**
  - [ ] Unit: Cart store — add item (new + qty merge), update qty, remove, apply/remove coupon, calculate totals
  - [ ] Unit: Checkout validation — each step validates required fields before proceeding
  - [ ] Component: Cart item — qty stepper updates, remove button asks confirmation, move to wishlist
  - [ ] Component: Cart summary — renders all lines, discount shows only with coupon
  - [ ] Component: Address form — required field validation, phone format, form submission
  - [ ] Component: Stripe PaymentElement — mounts correctly, error state renders
  - [ ] Component: Map picker — marker draggable, confirm sets coordinates
  - [ ] E2E: Full checkout flow — add items → enter address → select shipping → pay → confirmation
  - [ ] E2E: Apply coupon → discount reflected in summary → remove coupon → discount gone
  - [ ] E2E: Empty cart → shows empty state → click "Start Shopping" → navigates to home

### Phase 4: Account & Orders

- [ ] Profile page (`/profile`): avatar (with upload), personal info (name, email, phone), "Edit" mode with save, change password section
- [ ] Order history page (`/orders`): 3 tabs (Active, Completed, Cancelled), paginated order cards (order #, date, status badge, item count, total)
- [ ] Order detail page (`/orders/[id]`): full timeline (vertical stepper with timestamps), item list with images, payment info, shipping address, order totals
- [ ] Order tracking section: if status=shipped, show map with route + live driver position (WebSocket)
- [ ] "Cancel Order" button (only pending orders): confirmation modal → `POST /orders/{id}/cancel` → refresh
- [ ] "Reorder" button: adds all items back to cart → redirect to `/cart`
- [ ] Address management page (`/profile/addresses`): list of cards (label, address, default badge), edit/delete buttons, "Add New" button, set default toggle
- [ ] Wishlist page (`/wishlist`): grid of product cards + "Add to Cart" + "Remove" per item, empty state
- [ ] Notification center (`/notifications`): list with unread dot indicator, click marks as read, "Mark All Read" button, filter by type
- [ ] **Tests:**
  - [ ] Unit: Profile update — mutation sends correct data, optimistic update
  - [ ] Unit: Order cancellation — only available for pending status
  - [ ] Component: Order card — renders status badge with correct color, item count
  - [ ] Component: Order timeline — correct number of steps, timestamps display
  - [ ] Component: Address card — shows all fields, default badge, edit/delete actions
  - [ ] Component: Wishlist — remove animates, "Add to Cart" moves item
  - [ ] E2E: Profile → edit name → save → name updated
  - [ ] E2E: Orders → cancel pending order → status changes to cancelled
  - [ ] E2E: Wishlist → add item to cart → removed from wishlist

### Phase 5: CMS & Content

- [ ] Landing page: dynamic blocks from `GET /cms/pages/home` — support block types: `hero`, `banner`, `product_grid`, `text`, `image`, `video`, `countdown`
- [ ] Dynamic CMS pages (`/[slug]`): fetch from `GET /cms/pages/{slug}`, render blocks, 404 if not found
- [ ] About page (`/about`): company story, team, mission, values — content from CMS
- [ ] Contact page (`/contact`): contact form (name, email, subject, message) → `POST /contact`, map with store locations
- [ ] FAQ page (`/faq`): accordion with categories, search within FAQs
- [ ] Newsletter signup: email input in footer + dedicated opt-in page, `POST /newsletter/subscribe`, success confirmation
- [ ] **Tests:**
  - [ ] Unit: CMS block renderer — renders correct component per block type
  - [ ] Component: Contact form — validates required fields, submits correctly
  - [ ] Component: FAQ accordion — expands/collapses, search filters
  - [ ] E2E: Contact page — fill form → submit → success message
  - [ ] E2E: CMS page — visit `/about` → content renders from API

### Phase 6: Real-Time & PWA

- [ ] Laravel Echo + Reverb setup: `laravel-echo` + `pusher-js` client, connect to `NEXT_PUBLIC_WS_URL`
- [ ] Subscribe to private channels: `orders.{userId}` for order status updates → toast notification + update order list
- [ ] Subscribe to `feature-toggles` channel → on `FeatureToggleUpdated` event → re-fetch toggles
- [ ] Subscribe to `currencies` channel → on `ExchangeRateUpdated` → re-fetch rates
- [ ] FCM push notifications: `firebase/messaging` — request permission, register token via `POST /devices`, show browser notifications
- [ ] PWA install prompt: `beforeinstallprompt` event → custom `<InstallPrompt>` component (banner at bottom)
- [ ] Offline indicator: `<OfflineIndicator>` fixed banner when `navigator.onLine === false`
- [ ] Service worker caching: `serwist` (Workbox successor) — cache static assets (JS, CSS, images), network-first for API calls
- [ ] Background sync: queue failed cart mutations when offline → retry when online
- [ ] **Tests:**
  - [ ] Unit: Echo event handlers — verify correct action on order update, feature toggle, exchange rate events
  - [ ] Component: InstallPrompt — shows banner, "Install" triggers prompt, "Not Now" dismisses
  - [ ] Component: OfflineIndicator — shows when offline, hides when online
  - [ ] E2E: Trigger order update event → toast appears → order status updates in UI

### Phase 7: Polish

- [ ] Dynamic theming: fetch `GET /settings/theme` → set CSS custom properties (`--primary`, `--secondary`, etc.), cache in localStorage
- [ ] Dynamic metadata: fetch `GET /settings/meta` → apply `<title>`, favicon, og:image as defaults
- [ ] SEO: `generateMetadata()` per page with title, description, canonical URL, og tags
- [ ] Sitemap: `app/sitemap.ts` → dynamic sitemap from products, categories, CMS pages
- [ ] Robots.txt: `app/robots.ts` → allow all, point to sitemap
- [ ] JSON-LD structured data: `Product`, `BreadcrumbList`, `Organization`, `WebSite` schemas
- [ ] `next/image` optimization: all product images use `<Image>` with `sizes` prop, placeholder blur
- [ ] Code splitting: dynamic imports for heavy components (map, rich text editor, Stripe)
- [ ] Lazy loading: `IntersectionObserver` for below-fold sections (related products, reviews)
- [ ] Accessibility: skip-to-content link, ARIA labels on all interactive elements, keyboard navigation for modals/menus, focus ring visible
- [ ] Cross-browser testing: Chrome, Firefox, Safari, Edge — verify layout + functionality
- [ ] Responsive testing: 320px (mobile), 768px (tablet), 1024px (laptop), 1440px (desktop), 1920px (wide)
- [ ] Lighthouse optimization: target >90 on Performance, Accessibility, Best Practices, SEO
- [ ] Error pages: 404 (illustration, search suggestion, back to home), 500 (apologize, retry button)
- [ ] Empty states: custom illustrations for cart, wishlist, orders, search, notifications
- [ ] Animations: page transitions (fade), cart icon bounce on add, skeleton → content fade-in, hover effects on cards
- [ ] **Tests:**
  - [ ] Unit: Dynamic theme — CSS variables set correctly, fallback to defaults
  - [ ] Unit: Sitemap generation — includes all products, categories, CMS pages
  - [ ] Component: Error pages — 404 renders message + link, 500 renders retry button
  - [ ] Component: Empty states — correct illustration + message per type
  - [ ] E2E: Lighthouse CI — scores >90 on all categories for home page
  - [ ] Accessibility: `axe-core` scan on home, product detail, checkout — zero violations
  - [ ] Responsive: Playwright viewport tests — mobile, tablet, desktop snapshots match

### Phase 8: Localization (AR/EN)

- [ ] Install `next-intl` and configure in root layout with `NextIntlClientProvider`
- [ ] Setup `[locale]` segment: `app/[locale]/layout.tsx` wraps all pages, sets `<html lang dir>`
- [ ] Create `messages/en.json` with ALL UI strings (see Localization section above — 200+ keys across 18 namespaces)
- [ ] Create `messages/ar.json` with ALL Arabic translations (see Localization section above for full key list)
- [ ] Locale detection middleware: read `Accept-Language` header → redirect to `/en/` or `/ar/` if no locale in URL
- [ ] Language switcher component: dropdown in header — show flag icon + language name, switch preserves current path
- [ ] RTL layout: set `dir="rtl"` on `<html>` when locale is `ar`
  - Use Tailwind `ms-*`/`me-*` (margin-inline-start/end) instead of `ml-*`/`mr-*`
  - Use `ps-*`/`pe-*` for padding
  - Use `start-*`/`end-*` for positioning
  - Use `text-start`/`text-end` instead of `text-left`/`text-right`
  - Use `rtl:` variant for exceptions (e.g., `rtl:flex-row-reverse`)
- [ ] API locale header: add `Accept-Language: ${locale}` to Axios default headers
- [ ] Localize product data: use `product.name` (API returns translated field based on Accept-Language)
- [ ] Currency formatting: `Intl.NumberFormat(locale === 'ar' ? 'ar-SY' : 'en-US', ...)` for locale-aware digits
- [ ] Date formatting: `Intl.DateTimeFormat(locale, { dateStyle: 'medium' })` for dates
- [ ] SEO: `<link rel="alternate" hreflang="en" href="/en/..." />` + `<link rel="alternate" hreflang="ar" href="/ar/..." />`
- [ ] Locale-specific metadata: `generateMetadata()` returns locale-aware title + description
- [ ] **Tests:**
  - [ ] Unit: Locale middleware — redirects to correct locale based on Accept-Language
  - [ ] Unit: API header — verify `Accept-Language` matches current locale
  - [ ] Component: Language switcher — shows current locale, switch changes URL segment
  - [ ] Component: All pages render correctly in AR — text alignment, spacing, icon positions
  - [ ] E2E: Switch from English to Arabic → all text changes → URL updates to `/ar/` → RTL layout applies
  - [ ] E2E: Arabic product page — product name in Arabic, prices in Arabic numerals, RTL layout
  - [ ] Accessibility: RTL screen reader reads content in correct order
  - [ ] Visual regression: Playwright screenshots of key pages in EN vs AR — verify no layout breaks

### Phase 9: Feature Toggle Integration

- [ ] Fetch feature toggles: `GET /api/v1/features?app=web` on app init, store in Zustand with `persist`
- [ ] `useFeature(key)` hook: returns `{ enabled: boolean, metadata?: Record<string, any> }`
- [ ] `<FeatureGate feature="wishlist">` component: renders children only if feature enabled
- [ ] Conditional rendering:
  - Wishlist button on product card + nav — hidden when `wishlist` disabled
  - Review section on product detail — hidden when `reviews` disabled
  - Coupon input in cart — hidden when `coupons` disabled
  - Tax line in cart/checkout summary — hidden when `tax_display` disabled
  - Newsletter section in footer — hidden when `newsletter` disabled
  - COD payment in checkout — hidden when `cod_payment` disabled
  - Stripe payment in checkout — hidden when `stripe_payment` disabled
- [ ] WebSocket: listen for `FeatureToggleUpdated` → re-fetch toggles → UI updates reactively
- [ ] Fallback when offline: use cached toggles from localStorage, default to `enabled: true` if no cache
- [ ] **Tests:**
  - [ ] Unit: `useFeature` hook — returns correct value, re-renders on change
  - [ ] Unit: `FeatureGate` — renders children when enabled, renders nothing when disabled
  - [ ] Component: Wishlist button hidden when toggle disabled
  - [ ] Component: COD payment option hidden when toggle disabled
  - [ ] Component: Review section hidden when toggle disabled
  - [ ] E2E: Admin disables "reviews" toggle → web store product page no longer shows reviews section
  - [ ] Unit: Fallback — when API fails and no cache, all features default to enabled

### Phase 10: Currency Display

- [ ] `useCurrencies()` hook: `GET /currencies` with TanStack Query, `staleTime: 60min`
- [ ] `useCurrencyRates()` hook: `GET /currencies/rates?base=USD`, `staleTime: 15min`, `refetchOnWindowFocus`
- [ ] `useConvert(amount, from, to)` hook: server-side precise conversion via `GET /currencies/convert`
- [ ] `formatPrice(amount, currency, locale)` utility: handles symbol position, decimal digits, thousand/decimal separators, space between, Arabic numerals for AR locale
- [ ] `<PriceDisplay amount={100} />` component: auto-converts from USD to user's display currency, uses `formatPrice`
- [ ] `<PriceDisplay amount={100} showOriginal />`: shows converted price + `($100.00)` in smaller text
- [ ] `<CurrencySelector>` component: dropdown in header showing `symbol + code` per currency, selection stored in Zustand `displayCurrency` (persisted to localStorage)
- [ ] SYP-specific formatting: 0 decimal places, symbol `ل.س` after amount, comma thousands separator, Arabic numerals when locale=ar (`"١٬٤٥٠٬٠٠٠ ل.س"`)
- [ ] Checkout rate locking: at checkout step 4 (review), call `GET /currencies/convert` with `lock=true` → display locked rate + disclaimer
- [ ] WebSocket: listen for `ExchangeRateUpdated` → invalidate `useCurrencyRates` query → prices refresh automatically
- [ ] **Tests:**
  - [ ] Unit: `formatPrice(1450000, SYP, 'ar')` → `"١٬٤٥٠٬٠٠٠ ل.س"` (Arabic numerals, 0 decimals, symbol after)
  - [ ] Unit: `formatPrice(99.99, USD, 'en')` → `"$99.99"` (symbol before, 2 decimals)
  - [ ] Unit: `formatPrice(1450000, SYP, 'en')` → `"1,450,000 ل.س"` (English numerals, 0 decimals, symbol after)
  - [ ] Component: `<PriceDisplay>` — renders converted price, `showOriginal` adds original
  - [ ] Component: `<CurrencySelector>` — dropdown shows all currencies, selection persists across page loads
  - [ ] E2E: Select SYP → all prices on page show in SYP format → navigate to product detail → price still in SYP
  - [ ] E2E: Checkout → rate locked → price matches server conversion

### Phase 11: Smart App Banner & Deep Links

- [ ] Add `<meta name="apple-itunes-app" content="app-id=APP_ID, app-argument={currentUrl}" />` to root layout `<head>`
- [ ] Build `<SmartAppBanner>` component for Android/other mobile browsers (see Smart App Banner section above)
- [ ] Banner UX: app icon, title, description, "Open in App" button, dismiss "×" — dismissed state persists in `sessionStorage`
- [ ] Deep link resolve: on "Open in App" click, try `callme://open{pathname}` first → fallback to Play Store URL after 1.5s
- [ ] Backend: ensure `/.well-known/assetlinks.json` and `/.well-known/apple-app-site-association` served at domain root (via Nginx or API)
- [ ] Add `getAppDeepLink()` and `getIntentUrl()` utility functions in `lib/deepLink.ts`
- [ ] Add smart banner translation keys to `messages/en.json` and `messages/ar.json` (see Localization section: `smartBanner.*` namespace)
- [ ] **Tests:**
  - [ ] Component: `SmartAppBanner` — renders on Android mobile UA, hidden on desktop, hidden on iOS (uses meta tag)
  - [ ] Component: Dismiss → hides banner → page refresh still hidden (sessionStorage)
  - [ ] Unit: `getAppDeepLink('/products/iphone')` → `"https://callme.com/products/iphone"`
  - [ ] Unit: `getIntentUrl('/products/iphone')` → correct Android intent URL format
  - [ ] E2E: Visit on mobile viewport → banner visible → dismiss → banner hidden
