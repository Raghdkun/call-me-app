import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const productSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  slug: z.string().min(1, 'Slug is required'),
  description: z.string().optional(),
  short_description: z.string().optional(),
  sku: z.string().optional(),
  barcode: z.string().optional(),
  price: z.coerce.number().min(0, 'Price must be positive'),
  compare_at_price: z.coerce.number().min(0).optional().nullable(),
  cost_price: z.coerce.number().min(0).optional().nullable(),
  category_id: z.coerce.number().optional().nullable(),
  brand_id: z.coerce.number().optional().nullable(),
  status: z.enum(['published', 'draft', 'archived']),
  is_featured: z.boolean().default(false),
  is_taxable: z.boolean().default(true),
  track_inventory: z.boolean().default(true),
  stock_quantity: z.coerce.number().int().min(0).default(0),
  low_stock_threshold: z.coerce.number().int().min(0).default(5),
  weight: z.coerce.number().min(0).optional().nullable(),
  dimensions: z.string().optional().nullable(),
  meta_title: z.string().optional().nullable(),
  meta_description: z.string().optional().nullable(),
  tags: z.array(z.string()).default([]),
});

export const categorySchema = z.object({
  name: z.string().min(1, 'Category name is required'),
  slug: z.string().min(1, 'Slug is required'),
  description: z.string().optional(),
  parent_id: z.coerce.number().optional().nullable(),
  sort_order: z.coerce.number().int().default(0),
  is_active: z.boolean().default(true),
});

export const brandSchema = z.object({
  name: z.string().min(1, 'Brand name is required'),
  slug: z.string().min(1, 'Slug is required'),
  description: z.string().optional(),
  is_active: z.boolean().default(true),
});

export const collectionSchema = z.object({
  name: z.string().min(1, 'Collection name is required'),
  slug: z.string().min(1, 'Slug is required'),
  description: z.string().optional(),
  type: z.enum(['manual', 'auto']).default('manual'),
  is_active: z.boolean().default(true),
});

export const couponSchema = z.object({
  code: z.string().min(1, 'Coupon code is required').toUpperCase(),
  description: z.string().optional(),
  type: z.enum(['percentage', 'fixed']),
  value: z.coerce.number().min(0, 'Value must be positive'),
  min_order_amount: z.coerce.number().min(0).optional().nullable(),
  max_uses: z.coerce.number().int().min(1).optional().nullable(),
  starts_at: z.string().optional().nullable(),
  expires_at: z.string().optional().nullable(),
  is_active: z.boolean().default(true),
});

export const bannerSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  subtitle: z.string().optional(),
  link_url: z.string().url().optional().or(z.literal('')),
  link_text: z.string().optional(),
  position: z.string().min(1, 'Position is required'),
  target_apps: z.array(z.string()).min(1, 'Select at least one app'),
  starts_at: z.string().optional().nullable(),
  ends_at: z.string().optional().nullable(),
  is_active: z.boolean().default(true),
});

export const sliderSchema = z.object({
  name: z.string().min(1, 'Slider name is required'),
  position: z.string().min(1, 'Position is required'),
  autoplay: z.boolean().default(true),
  speed: z.coerce.number().int().min(1000).default(5000),
  is_active: z.boolean().default(true),
});

export const pageSchema = z.object({
  title: z.string().min(1, 'Page title is required'),
  slug: z.string().min(1, 'Slug is required'),
  content: z.string().optional(),
  meta_title: z.string().optional(),
  meta_description: z.string().optional(),
  status: z.enum(['published', 'draft']).default('draft'),
});

export const generalSettingsSchema = z.object({
  store_name: z.string().min(1, 'Store name is required'),
  store_email: z.string().email('Invalid email'),
  store_phone: z.string().optional(),
  store_address: z.string().optional(),
  default_locale: z.string().default('en'),
  timezone: z.string().default('UTC'),
  base_currency: z.string().default('USD'),
});

export const shippingZoneSchema = z.object({
  name: z.string().min(1, 'Zone name is required'),
  countries: z.array(z.string()).min(1, 'Select at least one country'),
  is_active: z.boolean().default(true),
});

export const shippingRateSchema = z.object({
  name: z.string().min(1, 'Rate name is required'),
  type: z.enum(['flat', 'free_above', 'weight_based']),
  price: z.coerce.number().min(0),
  free_above_amount: z.coerce.number().min(0).optional().nullable(),
  estimated_days: z.coerce.number().int().min(1),
});

export const taxRuleSchema = z.object({
  name: z.string().min(1, 'Tax name is required'),
  rate: z.coerce.number().min(0).max(100),
  region: z.string().min(1, 'Region is required'),
  is_active: z.boolean().default(true),
});

export const roleSchema = z.object({
  name: z.string().min(1, 'Role name is required'),
  display_name: z.string().min(1, 'Display name is required'),
  description: z.string().optional(),
  permissions: z.array(z.number()).default([]),
});

export const currencySchema = z.object({
  code: z.string().length(3, 'Must be 3 characters (ISO 4217)'),
  name: z.string().min(1, 'Name is required'),
  name_ar: z.string().min(1, 'Arabic name is required'),
  symbol: z.string().min(1, 'Symbol is required'),
  decimal_digits: z.coerce.number().int().min(0).max(4),
  symbol_position: z.enum(['before', 'after']),
  thousands_separator: z.string().default(','),
  decimal_separator: z.string().default('.'),
  is_base: z.boolean().default(false),
  is_active: z.boolean().default(true),
});

export const exchangeRateSchema = z.object({
  base_currency: z.string().length(3),
  target_currency: z.string().length(3),
  rate: z.coerce.number().positive('Rate must be positive'),
  buy_rate: z.coerce.number().positive().optional().nullable(),
  sell_rate: z.coerce.number().positive().optional().nullable(),
  source: z.enum(['manual', 'central_bank', 'market', 'api']),
  source_name: z.string().optional(),
  valid_until: z.string().optional().nullable(),
});

export type LoginData = z.infer<typeof loginSchema>;
export type ProductData = z.infer<typeof productSchema>;
export type ProductFormData = ProductData;
export type CategoryData = z.infer<typeof categorySchema>;
export type BrandData = z.infer<typeof brandSchema>;
export type CollectionData = z.infer<typeof collectionSchema>;
export type CouponData = z.infer<typeof couponSchema>;
export type BannerData = z.infer<typeof bannerSchema>;
export type SliderData = z.infer<typeof sliderSchema>;
export type PageFormData = z.infer<typeof pageSchema>;
export type PageData = PageFormData;
export type GeneralSettingsData = z.infer<typeof generalSettingsSchema>;
export type ShippingZoneData = z.infer<typeof shippingZoneSchema>;
export type ShippingRateData = z.infer<typeof shippingRateSchema>;
export type TaxRuleData = z.infer<typeof taxRuleSchema>;
export type RoleData = z.infer<typeof roleSchema>;
export type CurrencyData = z.infer<typeof currencySchema>;
export type ExchangeRateData = z.infer<typeof exchangeRateSchema>;

export const userSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Min 8 characters').optional().or(z.literal('')),
  role_id: z.coerce.number().min(1, 'Role is required'),
  is_active: z.boolean().default(true),
});

export type UserFormData = z.infer<typeof userSchema>;
