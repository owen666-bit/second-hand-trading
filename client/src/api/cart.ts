import api from './client';
import type { ApiResponse, CartItem } from '../types';

export function getCart() {
  return api.get<ApiResponse<CartItem[]>>('/cart');
}

export function addToCart(product_id: number, quantity = 1) {
  return api.post<ApiResponse<CartItem[]>>('/cart', { product_id, quantity });
}

export function updateCartItem(id: number, quantity: number) {
  return api.put<ApiResponse<null>>(`/cart/${id}`, { quantity });
}

export function removeCartItem(id: number) {
  return api.delete<ApiResponse<null>>(`/cart/${id}`);
}

export function clearCart() {
  return api.delete<ApiResponse<null>>('/cart/clear');
}

export function getCartCount() {
  return api.get<ApiResponse<{ count: number }>>('/cart/count');
}
