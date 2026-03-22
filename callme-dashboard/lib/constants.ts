export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';
export const AUTH_URL = process.env.NEXT_PUBLIC_AUTH_URL || 'http://localhost:8000/api/v1';
export const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:6001';

export const ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
  ME: '/auth/me',
  REFRESH: '/auth/refresh',

  // Dashboard
  DASHBOARD_STATS: '/admin/dashboard/stats',
  DASHBOARD_SALES_CHART: '/admin/dashboard/sales-chart',
  DASHBOARD_REVENUE_CHART: '/admin/dashboard/revenue-chart',
  DASHBOARD_TOP_PRODUCTS: '/admin/dashboard/top-products',
  DASHBOARD_LOW_STOCK: '/admin/dashboard/low-stock',

  // Products
  PRODUCTS: '/admin/products',
  PRODUCTS_BULK: '/admin/products/bulk-action',
  PRODUCTS_IMPORT: '/admin/products/import',

  // Categories
  CATEGORIES: '/admin/categories',
  CATEGORIES_TREE: '/admin/categories/tree',

  // Brands
  BRANDS: '/admin/brands',

  // Collections
  COLLECTIONS: '/admin/collections',

  // Orders
  ORDERS: '/admin/orders',

  // Customers
  CUSTOMERS: '/admin/customers',

  // Inventory
  INVENTORY: '/admin/inventory',
  INVENTORY_MOVEMENTS: '/admin/inventory/movements',

  // Coupons
  COUPONS: '/admin/coupons',

  // Reviews
  REVIEWS: '/admin/reviews',

  // CMS
  CMS_BANNERS: '/admin/cms/banners',
  CMS_SLIDERS: '/admin/cms/sliders',
  CMS_PAGES: '/admin/cms/pages',
  CMS_LANDING: '/admin/cms/landing',
  CMS_MEDIA: '/admin/media',

  // Users
  USERS: '/admin/users',

  // Roles
  ROLES: '/admin/roles',
  PERMISSIONS: '/admin/permissions/groups',

  // Reports
  REPORTS_SALES: '/admin/reports/sales',
  REPORTS_PRODUCTS: '/admin/reports/products',
  REPORTS_CUSTOMERS: '/admin/reports/customers',

  // Settings
  SETTINGS_GENERAL: '/admin/settings/general',
  SETTINGS_PAYMENT: '/admin/settings/payment',
  SETTINGS_SHIPPING: '/admin/shipping/zones',
  SETTINGS_TAX: '/admin/settings/tax-rules',
  SETTINGS_NOTIFICATIONS: '/admin/settings/notifications',
  SETTINGS_INVENTORY: '/admin/settings/inventory',

  // Theme
  THEME: '/admin/settings/theme',
  METADATA: '/admin/settings/metadata',

  // Features
  FEATURES: '/admin/features',

  // Currencies
  CURRENCIES: '/admin/currencies',
  CURRENCIES_RATES: '/admin/currencies/rates',
  CURRENCIES_RATES_HISTORY: '/admin/currencies/rates/history',
  CURRENCIES_RATES_SYNC: '/admin/currencies/rates/sync',
  CURRENCIES_CONVERT: '/currencies/convert',
  CURRENCIES_CONVERSIONS: '/admin/currencies/conversions',

  // Notifications
  NOTIFICATIONS: '/admin/notifications',

  // Translations
  TRANSLATIONS: '/admin/translations',
} as const;
