import api from './client';
import type { ApiResponse, User } from '../types';

export function login(username: string, password: string) {
  return api.post<ApiResponse<{ token: string; user: User }>>('/auth/login', { username, password });
}

export function register(data: { username: string; password: string; email: string; role: string }) {
  return api.post<ApiResponse<{ token: string; user: User }>>('/auth/register', data);
}

export function getMe() {
  return api.get<ApiResponse<User>>('/auth/me');
}
