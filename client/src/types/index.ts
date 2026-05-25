export interface User {
  id: number;
  username: string;
  email: string;
  phone: string;
  avatar: string;
  role: 'buyer' | 'seller';
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
}

export interface Product {
  id: number;
  seller_id: number;
  seller_name: string;
  seller_avatar: string;
  title: string;
  description: string;
  price: number;
  original_price: number | null;
  category_id: number | null;
  condition: 'like_new' | 'good' | 'fair' | 'used';
  images: string[];
  status: 'active' | 'sold' | 'delisted';
  view_count: number;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  id: number;
  product_id: number;
  product_title: string;
  product_image: string | null;
  price: number;
  quantity: number;
  seller_name: string;
  status: string;
  created_at: string;
}

export interface Order {
  id: number;
  order_no: string;
  buyer_id: number;
  buyer_name: string;
  seller_id: number;
  seller_name: string;
  product_id: number;
  product_title: string;
  product_image: string;
  quantity: number;
  unit_price: number;
  total_amount: number;
  shipping_address: string;
  buyer_note: string;
  status: 'pending_payment' | 'paid' | 'shipped' | 'completed' | 'cancelled';
  created_at: string;
  updated_at: string;
}

export interface Address {
  id: number;
  user_id: number;
  receiver_name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
  is_default: number;
  created_at: string;
}

export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

export interface PaginatedData<T> {
  data: T[];
  total: number;
}
