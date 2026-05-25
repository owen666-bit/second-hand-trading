import api from './client';
import type { ApiResponse, Product, Category, PaginatedData } from '../types';

export function getProducts(params: Record<string, string | number | undefined>) {
  const clean: Record<string, string | number> = {};
  for (const key of Object.keys(params)) {
    if (params[key] !== undefined && params[key] !== '') {
      clean[key] = params[key] as string | number;
    }
  }
  return api.get<ApiResponse<PaginatedData<Product>>>('/products', { params: clean });
}

export function getProduct(id: number) {
  return api.get<ApiResponse<Product>>(`/products/${id}`);
}

export function getHotProducts() {
  return api.get<ApiResponse<Product[]>>('/products/hot');
}

export function getCategories() {
  return api.get<ApiResponse<Category[]>>('/products/categories');
}

export function createProduct(data: {
  title: string; description: string; price: number;
  original_price?: number; category_id?: number; condition: string; images: string[];
}) {
  return api.post<ApiResponse<Product>>('/products', data);
}

export function updateProduct(id: number, data: Record<string, unknown>) {
  return api.put<ApiResponse<Product>>(`/products/${id}`, data);
}

export function updateProductStatus(id: number, status: string) {
  return api.patch<ApiResponse<null>>(`/products/${id}/status`, { status });
}

export function getMyProducts(page = 1, pageSize = 12) {
  return api.get<ApiResponse<PaginatedData<Product>>>('/products/my', { params: { page, pageSize } });
}
