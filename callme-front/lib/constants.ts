// API and app constants

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
export const API_BASE = `${API_URL}/api/v1`;

export const WS_HOST = process.env.NEXT_PUBLIC_REVERB_HOST || 'localhost';
export const WS_PORT = process.env.NEXT_PUBLIC_REVERB_PORT || '8080';
export const WS_KEY = process.env.NEXT_PUBLIC_REVERB_APP_KEY || '';

export const STRIPE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '';

export const GOOGLE_MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY || '';

export const DEFAULT_LOCALE = 'en';
export const SUPPORTED_LOCALES = ['en', 'ar'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const ITEMS_PER_PAGE = 20;
export const SEARCH_DEBOUNCE_MS = 300;
export const STALE_TIME = 5 * 60 * 1000; // 5 minutes
export const GC_TIME = 10 * 60 * 1000; // 10 minutes

// API endpoints
export const ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  LOGOUT: '/auth/logout',
  REFRESH: '/auth/refresh',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',
  VERIFY_EMAIL: '/auth/verify-email',
  ME: '/auth/me',

  // Products
  PRODUCTS: '/products',
  PRODUCT_BY_SLUG: (slug: string) => `/products/${slug}`,
  PRODUCTS_SEARCH: '/products/search',
  PRODUCTS_FEATURED: '/products/featured',

  // Categories
  CATEGORIES: '/categories',
  CATEGORY_BY_SLUG: (slug: string) => `/categories/${slug}`,

  // Brands
  BRANDS: '/brands',
  BRAND_BY_SLUG: (slug: string) => `/brands/${slug}`,

  // Collections
  COLLECTIONS: '/collections',
  COLLECTION_BY_SLUG: (slug: string) => `/collections/${slug}`,

  // Cart
  CART: '/cart',
  CART_ADD: '/cart/items',
  CART_UPDATE: (id: number) => `/cart/items/${id}`,
  CART_REMOVE: (id: number) => `/cart/items/${id}`,
  CART_CLEAR: '/cart/clear',
  CART_COUPON: '/cart/coupon',
  CART_COUPON_REMOVE: '/cart/coupon',

  // Checkout
  CHECKOUT: '/checkout',
  SHIPPING_METHODS: '/shipping-methods',
  PAYMENT_INTENT: '/checkout/payment-intent',

  // Orders
  ORDERS: '/orders',
  ORDER_BY_ID: (id: number) => `/orders/${id}`,
  ORDER_CANCEL: (id: number) => `/orders/${id}/cancel`,
  ORDER_REORDER: (id: number) => `/orders/${id}/reorder`,

  // Reviews
  REVIEWS: (productId: number) => `/products/${productId}/reviews`,
  REVIEW_CREATE: (productId: number) => `/products/${productId}/reviews`,
  REVIEW_HELPFUL: (reviewId: number) => `/reviews/${reviewId}/helpful`,

  // Wishlist
  WISHLIST: '/wishlist',
  WISHLIST_ADD: '/wishlist',
  WISHLIST_REMOVE: (productId: number) => `/wishlist/${productId}`,
  WISHLIST_CHECK: (productId: number) => `/wishlist/check/${productId}`,

  // Addresses
  ADDRESSES: '/addresses',
  ADDRESS_BY_ID: (id: number) => `/addresses/${id}`,
  ADDRESS_SET_DEFAULT: (id: number) => `/addresses/${id}/default`,

  // Profile
  PROFILE: '/profile',
  PROFILE_UPDATE: '/profile',
  PROFILE_PASSWORD: '/profile/password',
  PROFILE_AVATAR: '/profile/avatar',

  // Notifications
  NOTIFICATIONS: '/notifications',
  NOTIFICATIONS_MARK_READ: (id: string) => `/notifications/${id}/read`,
  NOTIFICATIONS_MARK_ALL_READ: '/notifications/read-all',

  // Settings/Theme
  THEME: '/settings/theme',
  APP_METADATA: '/app-metadata/web',
  CURRENCIES: '/currencies',
  CURRENCY_RATES: '/currencies/rates',
  CURRENCY_CONVERT: '/currencies/convert',
  FEATURES: '/features',

  // CMS
  CMS_PAGE: (slug: string) => `/cms/pages/${slug}`,
  SLIDERS: '/sliders',
  BANNERS: '/banners',
  LANDING_SECTIONS: '/landing-sections',

  // Newsletter
  NEWSLETTER_SUBSCRIBE: '/newsletter/subscribe',

  // Contact
  CONTACT: '/contact',

  // Sitemap
  SITEMAP_PRODUCTS: '/sitemap/products',
  SITEMAP_CATEGORIES: '/sitemap/categories',
} as const;
