import api from './client';
import type { ApiResponse, User, Address } from '../types';

export function getProfile() {
  return api.get<ApiResponse<User>>('/user/profile');
}

export function updateProfile(data: { phone?: string; email?: string; avatar?: string }) {
  return api.put<ApiResponse<User>>('/user/profile', data);
}

export function changePassword(old_password: string, new_password: string) {
  return api.put<ApiResponse<null>>('/user/password', { old_password, new_password });
}

export function getAddresses() {
  return api.get<ApiResponse<Address[]>>('/user/addresses');
}

export function createAddress(data: Omit<Address, 'id' | 'user_id' | 'created_at'>) {
  return api.post<ApiResponse<{ id: number }>>('/user/addresses', data);
}

export function updateAddress(id: number, data: Partial<Address>) {
  return api.put<ApiResponse<null>>(`/user/addresses/${id}`, data);
}

export function deleteAddress(id: number) {
  return api.delete<ApiResponse<null>>(`/user/addresses/${id}`);
}
