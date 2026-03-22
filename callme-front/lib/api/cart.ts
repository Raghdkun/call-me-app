import { api } from './client';
import { ENDPOINTS } from '../constants';
import type { ApiResponse } from '@/types/api';
import type { Cart, AddToCartRequest, UpdateCartItemRequest, AppliedCoupon } from '@/types/cart';

export const cartApi = {
  get: () =>
    api.get<ApiResponse<Cart>>(ENDPOINTS.CART),

  addItem: (data: AddToCartRequest) =>
    api.post<ApiResponse<Cart>>(ENDPOINTS.CART_ADD, data),

  updateItem: (itemId: number, data: UpdateCartItemRequest) =>
    api.put<ApiResponse<Cart>>(ENDPOINTS.CART_UPDATE(itemId), data),

  removeItem: (itemId: number) =>
    api.delete<ApiResponse<Cart>>(ENDPOINTS.CART_REMOVE(itemId)),

  clear: () =>
    api.post<ApiResponse<Cart>>(ENDPOINTS.CART_CLEAR),

  applyCoupon: (code: string) =>
    api.post<ApiResponse<{ coupon: AppliedCoupon; cart: Cart }>>(ENDPOINTS.CART_COUPON, { code }),

  removeCoupon: () =>
    api.delete<ApiResponse<Cart>>(ENDPOINTS.CART_COUPON_REMOVE),
};
