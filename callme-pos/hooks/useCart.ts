'use client';
import { useCartStore } from '@/stores/cartStore';
import type { Product, ProductVariant } from '@/types';

export function useCart() {
  const store = useCartStore();

  const addProduct = (product: Product, variant?: ProductVariant, quantity: number = 1) => {
    store.addItem(product, variant, quantity);
  };

  return {
    items: store.items,
    customer: store.customer,
    discount: store.discount,
    note: store.note,
    heldOrders: store.heldOrders,
    subtotal: store.subtotal(),
    taxAmount: store.taxAmount(),
    discountAmount: store.discountAmount(),
    total: store.total(),
    itemCount: store.itemCount(),
    addProduct,
    removeItem: store.removeItem,
    updateQuantity: store.updateQuantity,
    clearCart: store.clearCart,
    applyItemDiscount: store.applyItemDiscount,
    applyOrderDiscount: store.applyOrderDiscount,
    removeOrderDiscount: store.removeOrderDiscount,
    setCustomer: store.setCustomer,
    removeCustomer: store.removeCustomer,
    setNote: store.setNote,
    holdOrder: store.holdOrder,
    recallOrder: store.recallOrder,
    deleteHeldOrder: store.deleteHeldOrder,
  };
}
