import type { Address } from './user';

export interface Order {
  id: number;
  order_number: string;
  status: OrderStatus;
  items: OrderItem[];
  shipping_address: OrderAddress;
  shipping_method: string;
  shipping_cost: number;
  payment_method: string;
  payment_status: PaymentStatus;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  notes: string | null;
  coupon_code: string | null;
  timeline: OrderTimeline[];
  created_at: string;
  updated_at: string;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus =
  | 'pending'
  | 'paid'
  | 'failed'
  | 'refunded';

export interface OrderItem {
  id: number;
  product_id: number;
  variant_id: number | null;
  product_name: string;
  variant_name: string | null;
  image_url: string | null;
  price: number;
  quantity: number;
  total: number;
  slug: string;
}

export interface OrderAddress {
  name: string;
  phone: string;
  street: string;
  city: string;
  area: string | null;
  building: string | null;
  floor: string | null;
}

export interface OrderTimeline {
  status: OrderStatus;
  timestamp: string;
  note: string | null;
}

export interface ShippingMethod {
  id: number;
  name: string;
  description: string;
  price: number;
  estimated_days: number;
}

export interface CheckoutRequest {
  address_id?: number;
  shipping_address?: Record<string, unknown>;
  billing_address?: Record<string, unknown>;
  shipping_method_id: number;
  payment_method: string;
  notes?: string;
  payment_intent_id?: string;
  items?: Array<{
    product_id: number;
    variant_id: number | null;
    quantity: number;
  }>;
}
