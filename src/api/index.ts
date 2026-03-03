import type { AuthResponse, LoginCredentials, ProductsResponse } from '../types';

const BASE_URL = 'https://dummyjson.com';

export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...credentials, expiresInMins: 60 }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.message || 'Неверный логин или пароль');
  }

  return response.json();
}

export async function fetchProducts(params: {
  limit?: number;
  skip?: number;
  search?: string;
  sortBy?: string;
  order?: string;
}): Promise<ProductsResponse> {
  const { limit = 20, skip = 0, search, sortBy, order } = params;

  let url: string;

  if (search && search.trim()) {
    url = `${BASE_URL}/products/search?q=${encodeURIComponent(search)}&limit=${limit}&skip=${skip}`;
  } else {
    url = `${BASE_URL}/products?limit=${limit}&skip=${skip}`;
  }

  if (sortBy) {
    url += `&sortBy=${sortBy}&order=${order ?? 'asc'}`;
  }

  const response = await fetch(url);
  if (!response.ok) throw new Error('Ошибка загрузки товаров');
  return response.json();
}
