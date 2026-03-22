import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock zustand persist middleware to be a no-op in tests
vi.mock('zustand/middleware', async (importOriginal) => {
  const actual = await importOriginal() as Record<string, unknown>;
  return {
    ...actual,
    persist: (fn: (...args: unknown[]) => unknown) => fn,
  };
});

import { useCartStore } from '@/stores/cartStore';
import type { CartItem } from '@/types/cart';

const mockCartItem: CartItem = {
  id: 1,
  product_id: 101,
  variant_id: null,
  product_name: 'Test Product',
  variant_name: null,
  image_url: '/test.jpg',
  price: 29.99,
  quantity: 1,
  stock_quantity: 100,
  slug: 'test-product',
};

describe('useCartStore', () => {
  beforeEach(() => {
    // Reset store between tests
    useCartStore.setState({ items: [], isOpen: false });
  });

  it('starts with empty cart', () => {
    const state = useCartStore.getState();
    expect(state.items).toHaveLength(0);
    expect(state.isOpen).toBe(false);
  });

  it('adds item to cart', () => {
    useCartStore.getState().addItem(mockCartItem);
    const state = useCartStore.getState();
    expect(state.items).toHaveLength(1);
    expect(state.items[0].product_name).toBe('Test Product');
  });

  it('increments quantity for existing item', () => {
    useCartStore.getState().addItem(mockCartItem);
    useCartStore.getState().addItem(mockCartItem);
    const state = useCartStore.getState();
    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(2);
  });

  it('removes item from cart', () => {
    useCartStore.getState().addItem(mockCartItem);
    useCartStore.getState().removeItem(1);
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('updates item quantity', () => {
    useCartStore.getState().addItem(mockCartItem);
    useCartStore.getState().updateQuantity(1, 5);
    expect(useCartStore.getState().items[0].quantity).toBe(5);
  });

  it('enforces minimum quantity of 1', () => {
    useCartStore.getState().addItem(mockCartItem);
    useCartStore.getState().updateQuantity(1, 0);
    expect(useCartStore.getState().items[0].quantity).toBe(1);
  });

  it('clears cart', () => {
    useCartStore.getState().addItem(mockCartItem);
    useCartStore.getState().addItem({ ...mockCartItem, id: 2, product_id: 102, product_name: 'Another' });
    useCartStore.getState().clearCart();
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('calculates item count', () => {
    useCartStore.getState().addItem(mockCartItem);
    useCartStore.getState().addItem({ ...mockCartItem, id: 2, product_id: 102, product_name: 'Another', quantity: 3 });
    expect(useCartStore.getState().itemCount()).toBe(4);
  });

  it('calculates subtotal', () => {
    useCartStore.getState().addItem({ ...mockCartItem, quantity: 2 });
    expect(useCartStore.getState().subtotal()).toBeCloseTo(59.98, 2);
  });

  it('toggles cart drawer', () => {
    expect(useCartStore.getState().isOpen).toBe(false);
    useCartStore.getState().toggleDrawer();
    expect(useCartStore.getState().isOpen).toBe(true);
    useCartStore.getState().toggleDrawer();
    expect(useCartStore.getState().isOpen).toBe(false);
  });

  it('opens and closes drawer', () => {
    useCartStore.getState().openDrawer();
    expect(useCartStore.getState().isOpen).toBe(true);
    useCartStore.getState().closeDrawer();
    expect(useCartStore.getState().isOpen).toBe(false);
  });
});
