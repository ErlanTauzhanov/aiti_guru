import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { useProductsStore } from '../store/productsStore';
import type { Product, SortField } from '../types';
import AddProductModal from '../components/AddProductModal';
import './ProductsPage.css';

const COLUMNS: { label: string; field: SortField | null; width?: string }[] = [
  { label: 'Наименование', field: 'title', width: '30%' },
  { label: 'Вендор', field: 'brand', width: '14%' },
  { label: 'Артикул', field: 'sku', width: '14%' },
  { label: 'Оценка', field: 'rating', width: '10%' },
  { label: 'Цена, ₽', field: 'price', width: '13%' },
];

export default function ProductsPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const {
    products,
    total,
    loading,
    error,
    search,
    sort,
    page,
    limit,
    setSearch,
    setSort,
    setPage,
    loadProducts,
    addProductLocally,
  } = useProductsStore();

  const [showModal, setShowModal] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [searchInput, setSearchInput] = useState(search);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    loadProducts();
  }, []);

  const totalPages = Math.ceil(total / limit);
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      setSearch(value);
    }, 400);
  };

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === products.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(products.map((p) => p.id)));
    }
  };

  const handleAdd = (product: Product) => {
    addProductLocally(product);
    setShowModal(false);
    toast.success('Товар успешно добавлен!', {
      duration: 3000,
      style: { borderRadius: '8px', fontSize: '14px' },
    });
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getSortIcon = (field: SortField) => {
    if (sort.field !== field) return <SortIconDefault />;
    return sort.order === 'asc' ? <SortIconAsc /> : <SortIconDesc />;
  };

  const formatPrice = (price: number) => {
    const [int, dec] = price.toFixed(2).split('.');
    const formatted = int.replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');
    return (
      <span className="price-cell">
        {formatted} <span className="price-dec">{dec}</span>
      </span>
    );
  };

  const renderPagination = () => {
    const pages: (number | '...')[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page > 3) pages.push('...');
      for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
        pages.push(i);
      }
      if (page < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="products-layout">
      <header className="products-header">
        <div className="products-header-inner">
          <div className="header-left">
            <div className="header-logo">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <rect width="28" height="28" rx="6" fill="#3B5BDB"/>
                <path d="M5 21L10 9L14 17L18 11L23 21" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="header-brand">Aiti Guru</span>
          </div>
          <div className="header-right">
            <span className="header-user">
              {user?.firstName} {user?.lastName}
            </span>
            <button className="header-logout" onClick={handleLogout}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M6 14H3a1 1 0 01-1-1V3a1 1 0 011-1h3M10 11l4-4-4-4M14 8H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Выйти
            </button>
          </div>
        </div>
      </header>

      <main className="products-main">
        <div className="products-toolbar">
          <h1 className="products-page-title">Товары</h1>
          <div className="search-wrap">
            <svg className="search-icon" width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="7" cy="7" r="4.5" stroke="#adb5bd" strokeWidth="1.5"/>
              <path d="M10.5 10.5L13 13" stroke="#adb5bd" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <input
              type="text"
              className="search-input"
              placeholder="Найти"
              value={searchInput}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
            {searchInput && (
              <button
                className="search-clear"
                onClick={() => { setSearchInput(''); setSearch(''); }}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M1 1l10 10M11 1L1 11" stroke="#adb5bd" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            )}
          </div>
        </div>

        <div className="products-card">
          <div className="products-card-header">
            <span className="products-count-label">Все позиции</span>
            <div className="card-header-actions">
              <button className="refresh-btn" onClick={loadProducts} title="Обновить">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M13.5 8a5.5 5.5 0 11-1-3.24M13.5 2v3h-3" stroke="#868e96" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              <button className="add-btn" onClick={() => setShowModal(true)}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="6.5" stroke="white" strokeWidth="1.5"/>
                  <path d="M8 5v6M5 8h6" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                Добавить
              </button>
            </div>
          </div>

          {loading && (
            <div className="progress-bar-wrap">
              <div className="progress-bar" />
            </div>
          )}

          {error && <div className="products-error">{error}</div>}

          <div className="table-wrap">
            <table className="products-table">
              <thead>
                <tr>
                  <th className="col-check">
                    <label className="check-label">
                      <input
                        type="checkbox"
                        checked={selectedIds.size === products.length && products.length > 0}
                        onChange={toggleSelectAll}
                        className="check-input"
                      />
                      <span className="check-custom" />
                    </label>
                  </th>
                  <th className="col-thumb" />
                  {COLUMNS.map((col) => (
                    <th
                      key={col.label}
                      style={{ width: col.width }}
                      className={col.field ? 'sortable' : ''}
                      onClick={() => col.field && setSort(col.field)}
                    >
                      <span className="th-inner">
                        {col.label}
                        {col.field && (
                          <span className="sort-icon">{getSortIcon(col.field)}</span>
                        )}
                      </span>
                    </th>
                  ))}
                  <th className="col-actions" />
                </tr>
              </thead>
              <tbody>
                {products.length === 0 && !loading ? (
                  <tr>
                    <td colSpan={8} className="empty-cell">Товары не найдены</td>
                  </tr>
                ) : (
                  products.map((product) => (
                    <tr
                      key={product.id}
                      className={selectedIds.has(product.id) ? 'row-selected' : ''}
                    >
                      <td className="col-check">
                        <label className="check-label">
                          <input
                            type="checkbox"
                            checked={selectedIds.has(product.id)}
                            onChange={() => toggleSelect(product.id)}
                            className="check-input"
                          />
                          <span className="check-custom" />
                        </label>
                      </td>
                      <td className="col-thumb">
                        {product.thumbnail ? (
                          <img
                            src={product.thumbnail}
                            alt={product.title}
                            className="product-thumb"
                            loading="lazy"
                          />
                        ) : (
                          <div className="product-thumb product-thumb-placeholder" />
                        )}
                      </td>
                      <td className="col-name">
                        <div className="product-title">{product.title}</div>
                        <div className="product-category">{product.category}</div>
                      </td>
                      <td className="col-brand">{product.brand}</td>
                      <td className="col-sku">{product.sku}</td>
                      <td className="col-rating">
                        <span className={product.rating < 3 ? 'rating-low' : 'rating-normal'}>
                          {product.rating > 0 ? `${product.rating}/5` : '—'}
                        </span>
                      </td>
                      <td className="col-price">{formatPrice(product.price)}</td>
                      <td className="col-actions">
                        <button className="action-plus" title="Добавить в корзину">+</button>
                        <button className="action-minus" title="Убрать">
                          <svg width="14" height="2" viewBox="0 0 14 2" fill="none">
                            <path d="M1 1h12" stroke="#868e96" strokeWidth="1.5" strokeLinecap="round"/>
                          </svg>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="products-footer">
            <span className="showing-label">
              {total > 0 ? `Показано ${from}-${to} из ${total}` : ''}
            </span>
            <div className="pagination">
              <button
                className="page-btn page-arrow"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                <svg width="7" height="12" viewBox="0 0 7 12" fill="none">
                  <path d="M6 1L1 6l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              {renderPagination().map((p, i) =>
                p === '...' ? (
                  <span key={`dots-${i}`} className="page-dots">…</span>
                ) : (
                  <button
                    key={p}
                    className={`page-btn ${page === p ? 'page-btn--active' : ''}`}
                    onClick={() => setPage(p as number)}
                  >
                    {p}
                  </button>
                )
              )}
              <button
                className="page-btn page-arrow"
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
              >
                <svg width="7" height="12" viewBox="0 0 7 12" fill="none">
                  <path d="M1 1l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </main>

      {showModal && (
        <AddProductModal onClose={() => setShowModal(false)} onAdd={handleAdd} />
      )}
    </div>
  );
}

function SortIconDefault() {
  return (
    <svg width="10" height="12" viewBox="0 0 10 12" fill="none">
      <path d="M5 1v10M1 4l4-3 4 3M1 8l4 3 4-3" stroke="#ced4da" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function SortIconAsc() {
  return (
    <svg width="10" height="12" viewBox="0 0 10 12" fill="none">
      <path d="M5 1v10M1 4l4-3 4 3" stroke="#3B5BDB" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function SortIconDesc() {
  return (
    <svg width="10" height="12" viewBox="0 0 10 12" fill="none">
      <path d="M5 11V1M1 8l4 3 4-3" stroke="#3B5BDB" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
