import api from './client';
import type { ApiResponse, Order, PaginatedData } from '../types';

export function createOrder(data: { address_id: number; buyer_note?: string; cart_item_ids?: number[] }) {
  return api.post<ApiResponse<{ order_ids: number[] }>>('/orders', data);
}

export function getOrders(params: { role?: string; status?: string; page?: number; pageSize?: number }) {
  return api.get<ApiResponse<PaginatedData<Order>>>('/orders', { params });
}

export function getOrder(id: number) {
  return api.get<ApiResponse<Order>>(`/orders/${id}`);
}

export function updateOrderStatus(id: number, status: string) {
  return api.patch<ApiResponse<null>>(`/orders/${id}/status`, { status });
}

export function cancelOrder(id: number) {
  return api.patch<ApiResponse<null>>(`/orders/${id}/cancel`);
}
