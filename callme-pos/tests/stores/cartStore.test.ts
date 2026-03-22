import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock zustand persist middleware to be a no-op in tests
vi.mock('zustand/middleware', async (importOriginal) => {
  const actual = await importOriginal() as Record<string, unknown>;
  return {
    ...actual,
    persist: (fn: (...args: unknown[]) => unknown) => fn,
  };
});

// Mock generateCartItemId
vi.mock('@/lib/utils', async (importOriginal) => {
  const actual = await importOriginal() as Record<string, unknown>;
  let counter = 0;
  return {
    ...actual,
    generateCartItemId: () => `test-${++counter}`,
  };
});

import { useCartStore } from '@/stores/cartStore';
import type { Product } from '@/types';

const mockProduct: Product = {
  id: 1,
  slug: 'test-product',
  name: 'Test Product',
  short_description: 'Test',
  description: 'Test description',
  sku: 'TEST-001',
  barcode: '1234567890123',
  price: 29.99,
  compare_at_price: null,
  cost_price: 15.0,
  stock_quantity: 50,
  low_stock_threshold: 5,
  weight: null,
  is_active: true,
  is_featured: false,
  is_taxable: true,
  average_rating: 0,
  review_count: 0,
  images: [{ id: 1, url: '/test.jpg', alt: 'Test', sort_order: 0, variant_id: null }],
  variants: [],
  brand: null,
  category: null,
  categories: [],
  tags: [],
  specifications: [],
  created_at: '2025-01-01T00:00:00Z',
  updated_at: '2025-01-15T00:00:00Z',
};

describe('POS Cart Store', () => {
  beforeEach(() => {
    useCartStore.setState({
      items: [],
      customer: null,
      discount: null,
      note: '',
      heldOrders: [],
    });
  });

  it('starts with empty cart', () => {
    const state = useCartStore.getState();
    expect(state.items).toHaveLength(0);
    expect(state.customer).toBeNull();
    expect(state.discount).toBeNull();
  });

  it('adds item to cart', () => {
    useCartStore.getState().addItem(mockProduct);
    const state = useCartStore.getState();
    expect(state.items).toHaveLength(1);
    expect(state.items[0].name).toBe('Test Product');
    expect(state.items[0].unit_price).toBe(29.99);
    expect(state.items[0].quantity).toBe(1);
    expect(state.items[0].is_taxable).toBe(true);
  });

  it('increments quantity for duplicate product', () => {
    useCartStore.getState().addItem(mockProduct);
    useCartStore.getState().addItem(mockProduct);
    const state = useCartStore.getState();
    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(2);
  });

  it('adds separate items for different products', () => {
    useCartStore.getState().addItem(mockProduct);
    useCartStore.getState().addItem({ ...mockProduct, id: 2, name: 'Product B' });
    expect(useCartStore.getState().items).toHaveLength(2);
  });

  it('removes item by id', () => {
    useCartStore.getState().addItem(mockProduct);
    const itemId = useCartStore.getState().items[0].id;
    useCartStore.getState().removeItem(itemId);
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('updates item quantity', () => {
    useCartStore.getState().addItem(mockProduct);
    const itemId = useCartStore.getState().items[0].id;
    useCartStore.getState().updateQuantity(itemId, 5);
    expect(useCartStore.getState().items[0].quantity).toBe(5);
  });

  it('removes item when quantity set to 0', () => {
    useCartStore.getState().addItem(mockProduct);
    const itemId = useCartStore.getState().items[0].id;
    useCartStore.getState().updateQuantity(itemId, 0);
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('clears entire cart', () => {
    useCartStore.getState().addItem(mockProduct);
    useCartStore.getState().setCustomer({ id: 1, name: 'Test', email: null, phone: '+963912345678' } as any);
    useCartStore.getState().setNote('Test note');
    useCartStore.getState().clearCart();

    const state = useCartStore.getState();
    expect(state.items).toHaveLength(0);
    expect(state.customer).toBeNull();
    expect(state.discount).toBeNull();
    expect(state.note).toBe('');
  });

  // ── Calculations ──

  it('calculates subtotal', () => {
    useCartStore.getState().addItem(mockProduct);
    useCartStore.getState().addItem(mockProduct); // qty = 2
    expect(useCartStore.getState().subtotal()).toBeCloseTo(59.98, 2);
  });

  it('calculates tax amount (10%)', () => {
    useCartStore.getState().addItem(mockProduct);
    // line_total = 29.99 (taxable) → tax = 2.999 → rounded
    expect(useCartStore.getState().taxAmount()).toBeCloseTo(3.0, 1);
  });

  it('calculates total (subtotal - discounts + tax)', () => {
    useCartStore.getState().addItem(mockProduct);
    const total = useCartStore.getState().total();
    // subtotal=29.99, tax=~3.0, no discounts => ~32.99
    expect(total).toBeGreaterThan(29.99);
    expect(total).toBeLessThan(35);
  });

  it('counts items by total quantity', () => {
    useCartStore.getState().addItem(mockProduct);
    useCartStore.getState().addItem(mockProduct); // qty = 2
    useCartStore.getState().addItem({ ...mockProduct, id: 2, name: 'B' }); // qty = 1
    expect(useCartStore.getState().itemCount()).toBe(3);
  });

  // ── Discounts ──

  it('applies percentage item discount', () => {
    useCartStore.getState().addItem(mockProduct);
    const itemId = useCartStore.getState().items[0].id;
    useCartStore.getState().applyItemDiscount(itemId, 'percentage', 10);

    const item = useCartStore.getState().items[0];
    expect(item.discount_amount).toBeCloseTo(3.0, 1);
    expect(item.line_total).toBeCloseTo(26.99, 0);
  });

  it('applies fixed item discount', () => {
    useCartStore.getState().addItem(mockProduct);
    const itemId = useCartStore.getState().items[0].id;
    useCartStore.getState().applyItemDiscount(itemId, 'fixed', 5);

    const item = useCartStore.getState().items[0];
    expect(item.discount_amount).toBe(5);
    expect(item.line_total).toBeCloseTo(24.99, 2);
  });

  it('applies percentage order discount', () => {
    useCartStore.getState().addItem(mockProduct);
    useCartStore.getState().applyOrderDiscount('percentage', 10);

    const discount = useCartStore.getState().discount;
    expect(discount).not.toBeNull();
    expect(discount!.type).toBe('percentage');
    expect(discount!.amount).toBeCloseTo(3.0, 1);
  });

  it('removes order discount', () => {
    useCartStore.getState().addItem(mockProduct);
    useCartStore.getState().applyOrderDiscount('fixed', 5);
    useCartStore.getState().removeOrderDiscount();
    expect(useCartStore.getState().discount).toBeNull();
  });

  // ── Hold/Recall Orders ──

  it('holds current order', () => {
    useCartStore.getState().addItem(mockProduct);
    useCartStore.getState().setNote('Hold test');
    useCartStore.getState().holdOrder();

    const state = useCartStore.getState();
    expect(state.items).toHaveLength(0);
    expect(state.note).toBe('');
    expect(state.heldOrders).toHaveLength(1);
    expect(state.heldOrders[0].items).toHaveLength(1);
  });

  it('does not hold empty cart', () => {
    useCartStore.getState().holdOrder();
    expect(useCartStore.getState().heldOrders).toHaveLength(0);
  });

  it('recalls held order', () => {
    useCartStore.getState().addItem(mockProduct);
    useCartStore.getState().holdOrder();
    const heldId = useCartStore.getState().heldOrders[0].id;

    useCartStore.getState().recallOrder(heldId);
    const state = useCartStore.getState();
    expect(state.items).toHaveLength(1);
    expect(state.heldOrders).toHaveLength(0);
  });

  it('deletes held order', () => {
    useCartStore.getState().addItem(mockProduct);
    useCartStore.getState().holdOrder();
    const heldId = useCartStore.getState().heldOrders[0].id;

    useCartStore.getState().deleteHeldOrder(heldId);
    expect(useCartStore.getState().heldOrders).toHaveLength(0);
    expect(useCartStore.getState().items).toHaveLength(0); // still empty from hold
  });

  // ── Customer ──

  it('sets and removes customer', () => {
    const customer = { id: 1, name: 'Test Customer', email: 'test@example.com', phone: '+963912345678' } as any;
    useCartStore.getState().setCustomer(customer);
    expect(useCartStore.getState().customer?.name).toBe('Test Customer');

    useCartStore.getState().removeCustomer();
    expect(useCartStore.getState().customer).toBeNull();
  });

  it('sets note', () => {
    useCartStore.getState().setNote('Special instructions');
    expect(useCartStore.getState().note).toBe('Special instructions');
  });
});
