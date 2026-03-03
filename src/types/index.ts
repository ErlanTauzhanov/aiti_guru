export interface Product {
  id: number;
  title: string;
  price: number;
  rating: number;
  brand: string;
  sku: string;
  category: string;
  thumbnail: string;
  stock: number;
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

export interface AuthResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
  token: string;
  refreshToken: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
  expiresInMins?: number;
}

export type SortField = 'title' | 'price' | 'rating' | 'brand' | 'sku';
export type SortOrder = 'asc' | 'desc';

export interface SortState {
  field: SortField | null;
  order: SortOrder;
}

export interface AddProductForm {
  title: string;
  price: string;
  brand: string;
  sku: string;
}
