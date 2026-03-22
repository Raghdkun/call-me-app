// ── API Response Types ──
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
}

// ── Auth ──
export interface POSUser {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar_url?: string;
  permissions: string[];
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface PinLoginCredentials {
  pin: string;
  terminal_id: string;
}

export interface AuthResponse {
  user: POSUser;
  access_token: string;
  refresh_token: string;
}

// ── Products ──
export interface Product {
  id: number;
  name: string;
  name_ar?: string;
  slug: string;
  sku: string;
  barcode?: string;
  description?: string;
  price: number;
  compare_at_price?: number;
  cost_price?: number;
  status: 'published' | 'draft' | 'archived';
  is_featured: boolean;
  is_taxable: boolean;
  track_inventory: boolean;
  stock_quantity: number;
  low_stock_threshold: number;
  weight?: number;
  category_id?: number;
  category?: Category;
  brand_id?: number;
  brand?: Brand;
  images: ProductImage[];
  variants: ProductVariant[];
  tags?: string[];
  created_at: string;
  updated_at: string;
}

export interface ProductImage {
  id: number;
  url: string;
  alt?: string;
  is_primary: boolean;
  sort_order: number;
}

export interface ProductVariant {
  id: number;
  product_id: number;
  name: string;
  sku: string;
  barcode?: string;
  price: number;
  compare_at_price?: number;
  stock_quantity: number;
  attributes: Record<string, string>;
  image_url?: string;
}

export interface Category {
  id: number;
  name: string;
  name_ar?: string;
  slug: string;
  image_url?: string;
  parent_id?: number;
  sort_order: number;
  products_count?: number;
}

export interface Brand {
  id: number;
  name: string;
  name_ar?: string;
  slug: string;
  logo_url?: string;
}

// ── Cart ──
export interface CartItem {
  id: string; // unique cart line ID
  product_id: number;
  variant_id?: number;
  name: string;
  variant_name?: string;
  sku: string;
  barcode?: string;
  image_url?: string;
  unit_price: number;
  original_price: number;
  quantity: number;
  discount_type?: 'percentage' | 'fixed';
  discount_value?: number;
  discount_amount: number;
  line_total: number;
  note?: string;
  is_taxable: boolean;
}

export interface CartDiscount {
  type: 'percentage' | 'fixed' | 'coupon';
  value: number;
  coupon_code?: string;
  amount: number;
}

export interface HeldOrder {
  id: string;
  items: CartItem[];
  customer?: Customer;
  discount?: CartDiscount;
  note?: string;
  held_at: string;
  total: number;
}

// ── Customer ──
export interface Customer {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  avatar_url?: string;
  total_orders: number;
  total_spent: number;
  loyalty_points?: number;
}

// ── Orders ──
export interface Order {
  id: number;
  order_number: string;
  status: 'pending' | 'processing' | 'completed' | 'cancelled' | 'refunded';
  payment_status: 'pending' | 'paid' | 'partially_refunded' | 'refunded';
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  shipping_cost: number;
  total: number;
  items: OrderItem[];
  customer?: Customer;
  payments: Payment[];
  notes?: string;
  terminal_id?: string;
  shift_id?: number;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: number;
  product_id: number;
  variant_id?: number;
  name: string;
  variant_name?: string;
  sku: string;
  image_url?: string;
  unit_price: number;
  quantity: number;
  discount_amount: number;
  tax_amount: number;
  total: number;
}

export interface Payment {
  id: number;
  method: 'cash' | 'card' | 'store_credit';
  amount: number;
  currency: string;
  reference?: string;
  tendered?: number;
  change?: number;
  created_at: string;
}

// ── Shifts ──
export interface Shift {
  id: number;
  terminal_id: string;
  opened_by: number;
  closed_by?: number;
  opener_name: string;
  closer_name?: string;
  starting_cash: number;
  ending_cash?: number;
  expected_cash?: number;
  cash_difference?: number;
  total_sales: number;
  total_cash_sales: number;
  total_card_sales: number;
  total_refunds: number;
  total_transactions: number;
  items_sold: number;
  average_sale: number;
  cash_movements: CashMovement[];
  status: 'open' | 'closed';
  opened_at: string;
  closed_at?: string;
  notes?: string;
}

export interface CashMovement {
  id: number;
  shift_id: number;
  type: 'in' | 'out';
  amount: number;
  reason: string;
  performed_by: string;
  created_at: string;
}

export interface ShiftOpenPayload {
  terminal_id: string;
  starting_cash: number;
  denominations?: Record<string, number>;
  notes?: string;
}

export interface ShiftClosePayload {
  ending_cash: number;
  denominations?: Record<string, number>;
  notes?: string;
}

// ── Returns ──
export interface ReturnRequest {
  order_id: number;
  items: ReturnItem[];
  refund_method: 'cash' | 'card' | 'store_credit';
  refund_amount: number;
  reason: string;
  notes?: string;
}

export interface ReturnItem {
  product_id: number;
  variant_id?: number;
  quantity: number;
  reason: string;
}

export interface ReturnResult {
  id: number;
  order_id: number;
  refund_amount: number;
  refund_method: string;
  items: ReturnItem[];
  status: 'completed' | 'pending';
  created_at: string;
}

// ── Currency ──
export interface CurrencyRate {
  base: string;
  target: string;
  rate: number;
  buy_rate?: number;
  sell_rate?: number;
  updated_at: string;
}

// ── Feature Toggles ──
export interface FeatureToggle {
  id: number;
  key: string;
  name: string;
  is_enabled: boolean;
  app: string;
}

// ── Offline ──
export interface PendingOrder {
  id?: number;
  order_number: string;
  payload: Record<string, unknown>;
  status: 'pending' | 'syncing' | 'synced' | 'failed';
  retries: number;
  error?: string;
  created_at: Date;
}

export interface SyncQueueItem {
  id?: number;
  type: string;
  data: Record<string, unknown>;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  retries: number;
  created_at: Date;
}

// ── Cached types for IndexedDB ──
export interface CachedProduct {
  id: number;
  name: string;
  name_ar?: string;
  sku: string;
  barcode?: string;
  price: number;
  compare_at_price?: number;
  stock_quantity: number;
  low_stock_threshold: number;
  is_taxable: boolean;
  category_id?: number;
  image_url?: string;
  variants: ProductVariant[];
  tags?: string[];
}

export interface CachedCategory {
  id: number;
  name: string;
  name_ar?: string;
  sort_order: number;
  image_url?: string;
}

export interface CachedCustomer {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  loyalty_points?: number;
}

// ── Receipt ──
export interface ReceiptData {
  store_name: string;
  store_address: string;
  store_phone: string;
  receipt_number: string;
  date: string;
  cashier: string;
  terminal: string;
  items: ReceiptItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  total_syr?: number;
  exchange_rate?: number;
  payments: ReceiptPayment[];
  customer?: { name: string; phone?: string };
  return_policy?: string;
}

export interface ReceiptItem {
  name: string;
  variant?: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface ReceiptPayment {
  method: string;
  amount: number;
  currency: string;
  tendered?: number;
  change?: number;
}

// ── Denomination counting ──
export const DENOMINATIONS = [
  { label: '$100', value: 100 },
  { label: '$50', value: 50 },
  { label: '$20', value: 20 },
  { label: '$10', value: 10 },
  { label: '$5', value: 5 },
  { label: '$1', value: 1 },
  { label: '25¢', value: 0.25 },
  { label: '10¢', value: 0.10 },
  { label: '5¢', value: 0.05 },
  { label: '1¢', value: 0.01 },
] as const;

export const SYR_DENOMINATIONS = [
  { label: '5,000 ل.س', value: 5000 },
  { label: '2,000 ل.س', value: 2000 },
  { label: '1,000 ل.س', value: 1000 },
  { label: '500 ل.س', value: 500 },
  { label: '200 ل.س', value: 200 },
  { label: '100 ل.س', value: 100 },
  { label: '50 ل.س', value: 50 },
] as const;
