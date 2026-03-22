// API Types
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number;
  to: number;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  status: number;
}

export interface ApiListParams {
  page?: number;
  per_page?: number;
  sort?: string;
  search?: string;
  [key: string]: string | number | boolean | undefined;
}

// Auth
export interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  role: Role;
  permissions: string[];
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

// Roles & Permissions
export interface Role {
  id: number;
  name: string;
  display_name: string;
  description: string | null;
  users_count?: number;
  permissions: Permission[];
  created_at: string;
  updated_at: string;
}

export interface Permission {
  id: number;
  name: string;
  display_name: string;
  group: string;
}

export interface PermissionGroup {
  name: string;
  permissions: Permission[];
}

// Products
export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  short_description: string | null;
  sku: string | null;
  barcode: string | null;
  price: number;
  compare_at_price: number | null;
  cost_price: number | null;
  category_id: number | null;
  brand_id: number | null;
  status: 'published' | 'draft' | 'archived';
  is_featured: boolean;
  is_taxable: boolean;
  track_inventory: boolean;
  stock_quantity: number;
  low_stock_threshold: number;
  weight: number | null;
  dimensions: string | null;
  meta_title: string | null;
  meta_description: string | null;
  average_rating: number;
  review_count: number;
  tags: string[];
  images: ProductImage[];
  variants: ProductVariant[];
  category: Category | null;
  brand: Brand | null;
  specifications: ProductSpecification[];
  created_at: string;
  updated_at: string;
}

export interface ProductImage {
  id: number;
  url: string;
  alt: string | null;
  sort_order: number;
  is_primary: boolean;
}

export interface ProductVariant {
  id: number;
  product_id: number;
  sku: string | null;
  price: number | null;
  compare_at_price: number | null;
  stock_quantity: number;
  options: Record<string, string>;
  image_url: string | null;
  is_active: boolean;
}

export interface ProductSpecification {
  key: string;
  value: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  parent_id: number | null;
  sort_order: number;
  is_active: boolean;
  children?: Category[];
  products_count?: number;
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  logo_url: string | null;
  is_active: boolean;
  products_count?: number;
}

export interface Collection {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  type: 'manual' | 'auto';
  rules: Record<string, unknown> | null;
  is_active: boolean;
  products_count?: number;
  products?: Product[];
}

export interface Review {
  id: number;
  product_id: number;
  user_id: number;
  rating: number;
  title: string | null;
  comment: string | null;
  is_approved: boolean;
  user: { id: number; name: string; email: string };
  product: { id: number; name: string; slug: string };
  created_at: string;
}

// Orders
export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface Order {
  id: number;
  order_number: string;
  user_id: number;
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: string;
  source: 'web' | 'mobile' | 'pos';
  subtotal: number;
  shipping_cost: number;
  tax_amount: number;
  discount_amount: number;
  total: number;
  currency: string;
  notes: string | null;
  shipping_address: OrderAddress;
  billing_address: OrderAddress | null;
  items: OrderItem[];
  timeline: OrderTimelineEvent[];
  customer: { id: number; name: string; email: string; phone: string | null };
  tracking_number: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderAddress {
  name: string;
  street: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  phone: string | null;
}

export interface OrderItem {
  id: number;
  product_id: number;
  product_name: string;
  variant_id: number | null;
  variant_name: string | null;
  sku: string | null;
  quantity: number;
  unit_price: number;
  total: number;
  image_url: string | null;
}

export interface OrderTimelineEvent {
  id: number;
  status: string;
  note: string | null;
  actor: string;
  timestamp: string;
}

// Customers
export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  total_orders: number;
  total_spent: number;
  average_order_value: number;
  last_order_at: string | null;
  addresses: CustomerAddress[];
  created_at: string;
  updated_at: string;
}

export interface CustomerAddress {
  id: number;
  name: string;
  address_line_1: string;
  address_line_2: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  phone: string | null;
  is_default: boolean;
}

// Inventory
export interface InventoryItem {
  id: number;
  product_id: number;
  product_name: string;
  product_image: string | null;
  variant_id: number | null;
  variant_name: string | null;
  sku: string | null;
  stock_quantity: number;
  low_stock_threshold: number;
  status: 'in_stock' | 'low_stock' | 'out_of_stock';
}

export interface StockMovement {
  id: number;
  product_id: number;
  product_name: string;
  variant_id: number | null;
  variant_name: string | null;
  type: 'in' | 'out';
  quantity: number;
  reason: string;
  notes: string | null;
  adjusted_by: string;
  created_at: string;
}

// Coupons
export interface Coupon {
  id: number;
  code: string;
  description: string | null;
  type: 'percentage' | 'fixed';
  value: number;
  min_order_amount: number | null;
  max_uses: number | null;
  used_count: number;
  starts_at: string | null;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
}

// CMS
export interface Banner {
  id: number;
  title: string;
  subtitle: string | null;
  image_url: string;
  mobile_image_url: string | null;
  link_url: string | null;
  link_text: string | null;
  position: string;
  target_apps: string[];
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface Slider {
  id: number;
  name: string;
  position: string;
  autoplay: boolean;
  speed: number;
  is_active: boolean;
  items: SliderItem[];
  slides_count?: number;
}

export interface SliderItem {
  id: number;
  slider_id: number;
  title: string | null;
  subtitle: string | null;
  image_url: string;
  mobile_image_url: string | null;
  video_url: string | null;
  link_url: string | null;
  button_text: string | null;
  text_position: 'left' | 'center' | 'right';
  overlay_opacity: number;
  sort_order: number;
}

export interface CmsPage {
  id: number;
  title: string;
  slug: string;
  content: string | null;
  blocks: CmsBlock[];
  meta_title: string | null;
  meta_description: string | null;
  status: 'published' | 'draft';
  created_at: string;
  updated_at: string;
}

export interface CmsBlock {
  id: string;
  type: string;
  data: Record<string, unknown>;
  sort_order: number;
}

export interface MediaFile {
  id: number;
  filename: string;
  original_name: string;
  mime_type: string;
  size: number;
  url: string;
  thumbnail_url: string | null;
  used_in_count: number;
  created_at: string;
}

// Settings
export interface GeneralSettings {
  store_name: string;
  store_email: string;
  store_phone: string;
  store_address: string;
  default_locale: string;
  timezone: string;
  base_currency: string;
}

export interface PaymentSettings {
  stripe_enabled: boolean;
  stripe_public_key: string;
  stripe_secret_key: string;
  stripe_webhook_secret: string;
  cod_enabled: boolean;
  cod_description: string;
  test_mode: boolean;
}

export interface ShippingZone {
  id: number;
  name: string;
  countries: string[];
  rates: ShippingRate[];
  is_active: boolean;
}

export interface ShippingRate {
  id: number;
  name: string;
  type: 'flat' | 'free_above' | 'weight_based';
  price: number;
  free_above_amount: number | null;
  weight_tiers: WeightTier[] | null;
  estimated_days: number;
}

export interface WeightTier {
  min_weight: number;
  max_weight: number;
  price: number;
}

export interface TaxRule {
  id: number;
  name: string;
  rate: number;
  region: string;
  is_active: boolean;
}

// Theme
export interface ThemeConfig {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    border: string;
  };
  fonts: {
    body: string;
    heading: string;
  };
  border_radius: number;
  app: string;
}

export interface AppMetadata {
  app: string;
  name: string;
  short_name: string;
  description: string;
  tagline: string;
  favicon_url: string | null;
  icon_192_url: string | null;
  icon_512_url: string | null;
  og_image_url: string | null;
  theme_color: string;
  background_color: string;
  analytics_id: string | null;
  pixel_id: string | null;
  social_links: Record<string, string>;
  contact: Record<string, string>;
}

// Feature Toggles
export interface FeatureToggle {
  id: number;
  key: string;
  name: string;
  description: string;
  is_enabled: boolean;
  group_name: string;
  target_apps: string[];
}

// Currency
export interface Currency {
  id: number;
  code: string;
  name: string;
  name_ar: string;
  symbol: string;
  decimal_digits: number;
  symbol_position: 'before' | 'after';
  thousands_separator: string;
  decimal_separator: string;
  is_base: boolean;
  is_active: boolean;
}

export interface ExchangeRate {
  id: number;
  base_currency: string;
  target_currency: string;
  rate: number;
  buy_rate: number | null;
  sell_rate: number | null;
  source: 'manual' | 'central_bank' | 'market' | 'api';
  source_name: string | null;
  priority: number;
  valid_until: string | null;
  updated_at: string;
}

export interface ConversionLog {
  id: number;
  order_number: string | null;
  from_currency: string;
  from_amount: number;
  to_currency: string;
  to_amount: number;
  rate_used: number;
  source: string;
  type: 'order' | 'display' | 'report' | 'pos';
  created_at: string;
}

// Notifications
export interface Notification {
  id: number;
  type: string;
  title: string;
  message: string;
  data: Record<string, unknown>;
  read_at: string | null;
  created_at: string;
}

// Reports
export interface DashboardStats {
  total_orders: number;
  total_orders_change: number;
  total_revenue: number;
  total_revenue_change: number;
  total_customers: number;
  total_customers_change: number;
  total_products: number;
  total_products_change: number;
  today_orders: number;
  today_revenue: number;
}

export interface SalesChartData {
  date: string;
  sales: number;
  orders: number;
}

export interface RevenueChartData {
  date: string;
  web: number;
  mobile: number;
  pos: number;
}

export interface TopProduct {
  id: number;
  name: string;
  image_url: string | null;
  units_sold: number;
  revenue: number;
}

export interface LowStockItem {
  id: number;
  product_name: string;
  image_url: string | null;
  current_stock: number;
  threshold: number;
  sku: string | null;
}

export interface SalesReport {
  total_sales: number;
  total_orders: number;
  average_order_value: number;
  total_refunds: number;
  by_payment_method: { method: string; amount: number; count: number }[];
  by_source: { source: string; amount: number; count: number }[];
  chart: SalesChartData[];
}

export interface ProductPerformance {
  product_id: number;
  product_name: string;
  views: number;
  add_to_cart: number;
  sales: number;
  revenue: number;
  conversion_rate: number;
}

export interface CustomerInsight {
  new_customers: number;
  returning_customers: number;
  average_lifetime_value: number;
  top_customers: { id: number; name: string; email: string; total_spent: number; orders_count: number }[];
}

// Translation
export interface TranslationEntry {
  field: string;
  en: string;
  ar: string;
}
