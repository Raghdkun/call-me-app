import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  CartItem,
  CartDiscount,
  Customer,
  HeldOrder,
  Product,
  ProductVariant,
} from '@/types';
import { generateCartItemId } from '@/lib/utils';

interface CartState {
  items: CartItem[];
  customer: Customer | null;
  discount: CartDiscount | null;
  note: string;
  heldOrders: HeldOrder[];
}

interface CartActions {
  addItem: (product: Product, variant?: ProductVariant, quantity?: number) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  applyItemDiscount: (itemId: string, type: 'percentage' | 'fixed', value: number) => void;
  applyOrderDiscount: (type: 'percentage' | 'fixed' | 'coupon', value: number, couponCode?: string) => void;
  removeOrderDiscount: () => void;
  setCustomer: (customer: Customer) => void;
  removeCustomer: () => void;
  setNote: (note: string) => void;
  holdOrder: () => void;
  recallOrder: (id: string) => void;
  deleteHeldOrder: (id: string) => void;
}

interface CartGetters {
  subtotal: () => number;
  taxAmount: () => number;
  discountAmount: () => number;
  total: () => number;
  itemCount: () => number;
}

function calcLineTotal(item: Pick<CartItem, 'unit_price' | 'quantity' | 'discount_amount'>): number {
  return Math.round((item.unit_price * item.quantity - item.discount_amount) * 100) / 100;
}

function calcItemDiscount(
  unitPrice: number,
  quantity: number,
  type?: 'percentage' | 'fixed',
  value?: number,
): number {
  if (!type || !value) return 0;
  if (type === 'percentage') {
    return Math.round(unitPrice * quantity * (value / 100) * 100) / 100;
  }
  return Math.min(value, unitPrice * quantity);
}

export const useCartStore = create<CartState & CartActions & CartGetters>()(
  persist(
    (set, get) => ({
      items: [],
      customer: null,
      discount: null,
      note: '',
      heldOrders: [],

      // ── Getters ──

      subtotal: () =>
        get().items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0),

      taxAmount: () => {
        const items = get().items;
        const taxableSubtotal = items
          .filter((i) => i.is_taxable)
          .reduce((sum, i) => sum + (i.line_total), 0);
        return Math.round(taxableSubtotal * 0.10 * 100) / 100;
      },

      discountAmount: () => {
        const state = get();
        const itemDiscounts = state.items.reduce((sum, i) => sum + i.discount_amount, 0);
        const orderDiscount = state.discount?.amount ?? 0;
        return Math.round((itemDiscounts + orderDiscount) * 100) / 100;
      },

      total: () => {
        const state = get();
        const sub = state.subtotal();
        const tax = state.taxAmount();
        const itemDiscounts = state.items.reduce((sum, i) => sum + i.discount_amount, 0);
        const orderDiscount = state.discount?.amount ?? 0;
        return Math.round((sub - itemDiscounts - orderDiscount + tax) * 100) / 100;
      },

      itemCount: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),

      // ── Actions ──

      addItem: (product, variant, quantity = 1) => {
        set((state) => {
          const existingIndex = state.items.findIndex(
            (i) =>
              i.product_id === product.id &&
              i.variant_id === (variant?.id ?? undefined),
          );

          if (existingIndex >= 0) {
            const updated = [...state.items];
            const item = { ...updated[existingIndex] };
            item.quantity += quantity;
            item.discount_amount = calcItemDiscount(
              item.unit_price,
              item.quantity,
              item.discount_type,
              item.discount_value,
            );
            item.line_total = calcLineTotal(item);
            updated[existingIndex] = item;
            return { items: updated };
          }

          const unitPrice = variant?.price ?? product.price;
          const newItem: CartItem = {
            id: generateCartItemId(),
            product_id: product.id,
            variant_id: variant?.id,
            name: product.name,
            variant_name: variant?.name,
            sku: variant?.sku ?? product.sku,
            barcode: variant?.barcode ?? product.barcode,
            image_url: variant?.image_url ?? product.images?.[0]?.url,
            unit_price: unitPrice,
            original_price: unitPrice,
            quantity,
            discount_amount: 0,
            line_total: Math.round(unitPrice * quantity * 100) / 100,
            is_taxable: product.is_taxable,
          };

          return { items: [...state.items, newItem] };
        });
      },

      removeItem: (itemId) =>
        set((state) => ({
          items: state.items.filter((i) => i.id !== itemId),
        })),

      updateQuantity: (itemId, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return { items: state.items.filter((i) => i.id !== itemId) };
          }
          return {
            items: state.items.map((item) => {
              if (item.id !== itemId) return item;
              const discountAmt = calcItemDiscount(
                item.unit_price,
                quantity,
                item.discount_type,
                item.discount_value,
              );
              return {
                ...item,
                quantity,
                discount_amount: discountAmt,
                line_total: calcLineTotal({ unit_price: item.unit_price, quantity, discount_amount: discountAmt }),
              };
            }),
          };
        }),

      clearCart: () =>
        set({ items: [], customer: null, discount: null, note: '' }),

      applyItemDiscount: (itemId, type, value) =>
        set((state) => ({
          items: state.items.map((item) => {
            if (item.id !== itemId) return item;
            const discountAmt = calcItemDiscount(item.unit_price, item.quantity, type, value);
            return {
              ...item,
              discount_type: type,
              discount_value: value,
              discount_amount: discountAmt,
              line_total: calcLineTotal({ unit_price: item.unit_price, quantity: item.quantity, discount_amount: discountAmt }),
            };
          }),
        })),

      applyOrderDiscount: (type, value, couponCode) =>
        set((state) => {
          const sub = state.items.reduce((s, i) => s + i.line_total, 0);
          let amount: number;
          if (type === 'percentage') {
            amount = Math.round(sub * (value / 100) * 100) / 100;
          } else {
            amount = Math.min(value, sub);
          }
          return {
            discount: {
              type,
              value,
              coupon_code: couponCode,
              amount,
            },
          };
        }),

      removeOrderDiscount: () => set({ discount: null }),

      setCustomer: (customer) => set({ customer }),

      removeCustomer: () => set({ customer: null }),

      setNote: (note) => set({ note }),

      holdOrder: () =>
        set((state) => {
          if (state.items.length === 0) return state;

          const heldOrder: HeldOrder = {
            id: `hold_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            items: state.items,
            customer: state.customer ?? undefined,
            discount: state.discount ?? undefined,
            note: state.note || undefined,
            held_at: new Date().toISOString(),
            total: state.total(),
          };

          return {
            items: [],
            customer: null,
            discount: null,
            note: '',
            heldOrders: [...state.heldOrders, heldOrder],
          };
        }),

      recallOrder: (id) =>
        set((state) => {
          const order = state.heldOrders.find((o) => o.id === id);
          if (!order) return state;

          return {
            items: order.items,
            customer: order.customer ?? null,
            discount: order.discount ?? null,
            note: order.note ?? '',
            heldOrders: state.heldOrders.filter((o) => o.id !== id),
          };
        }),

      deleteHeldOrder: (id) =>
        set((state) => ({
          heldOrders: state.heldOrders.filter((o) => o.id !== id),
        })),
    }),
    {
      name: 'pos-held-orders',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ heldOrders: state.heldOrders }),
    },
  ),
);
