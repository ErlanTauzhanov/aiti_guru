import { create } from 'zustand';
import type { Product, SortState } from '../types';
import { fetchProducts } from '../api';

interface ProductsStore {
  products: Product[];
  total: number;
  loading: boolean;
  error: string | null;
  search: string;
  sort: SortState;
  page: number;
  limit: number;

  setSearch: (search: string) => void;
  setSort: (field: SortState['field']) => void;
  setPage: (page: number) => void;
  loadProducts: () => Promise<void>;
  addProductLocally: (product: Product) => void;
}

export const useProductsStore = create<ProductsStore>((set, get) => ({
  products: [],
  total: 0,
  loading: false,
  error: null,
  search: '',
  sort: { field: null, order: 'asc' },
  page: 1,
  limit: 20,

  setSearch: (search: string) => {
    set({ search, page: 1 });
    get().loadProducts();
  },

  setSort: (field: SortState['field']) => {
    const current = get().sort;
    let order: SortState['order'] = 'asc';
    if (current.field === field && current.order === 'asc') order = 'desc';
    set({ sort: { field, order }, page: 1 });
    get().loadProducts();
  },

  setPage: (page: number) => {
    set({ page });
    get().loadProducts();
  },

  loadProducts: async () => {
    const { search, sort, page, limit } = get();
    set({ loading: true, error: null });
    try {
      const skip = (page - 1) * limit;
      const data = await fetchProducts({
        limit,
        skip,
        search,
        sortBy: sort.field ?? undefined,
        order: sort.order,
      });
      set({ products: data.products, total: data.total, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  addProductLocally: (product: Product) => {
    set((state) => ({
      products: [product, ...state.products],
      total: state.total + 1,
    }));
  },
}));
