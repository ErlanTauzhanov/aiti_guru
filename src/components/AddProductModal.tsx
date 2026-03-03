import { useState, type FormEvent } from 'react';
import type { AddProductForm, Product } from '../types';
import './AddProductModal.css';

interface Props {
  onClose: () => void;
  onAdd: (product: Product) => void;
}

export default function AddProductModal({ onClose, onAdd }: Props) {
  const [form, setForm] = useState<AddProductForm>({
    title: '',
    price: '',
    brand: '',
    sku: '',
  });
  const [errors, setErrors] = useState<Partial<AddProductForm>>({});

  const validate = () => {
    const newErrors: Partial<AddProductForm> = {};
    if (!form.title.trim()) newErrors.title = 'Введите наименование';
    if (!form.price.trim()) {
      newErrors.price = 'Введите цену';
    } else if (isNaN(Number(form.price)) || Number(form.price) < 0) {
      newErrors.price = 'Некорректная цена';
    }
    if (!form.brand.trim()) newErrors.brand = 'Введите вендора';
    if (!form.sku.trim()) newErrors.sku = 'Введите артикул';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const newProduct: Product = {
      id: Date.now(),
      title: form.title.trim(),
      price: Number(form.price),
      brand: form.brand.trim(),
      sku: form.sku.trim(),
      rating: 0,
      category: 'Новый товар',
      thumbnail: '',
      stock: 0,
    };

    onAdd(newProduct);
  };

  const handleChange = (field: keyof AddProductForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Добавить товар</h2>
          <button className="modal-close" onClick={onClose} type="button">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M2 2l14 14M16 2L2 16" stroke="#868e96" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form" noValidate>
          {(
            [
              { field: 'title', label: 'Наименование', placeholder: 'Например: iPhone 15 Pro' },
              { field: 'price', label: 'Цена (₽)', placeholder: '0.00', type: 'number' },
              { field: 'brand', label: 'Вендор', placeholder: 'Например: Apple' },
              { field: 'sku', label: 'Артикул', placeholder: 'Например: SKU-001' },
            ] as const
          ).map(({ field, label, placeholder, type }) => (
            <div className="modal-field" key={field}>
              <label className="modal-label">{label}</label>
              <input
                type={type ?? 'text'}
                className={`modal-input ${errors[field] ? 'modal-input--error' : ''}`}
                placeholder={placeholder}
                value={form[field]}
                onChange={(e) => handleChange(field, e.target.value)}
              />
              {errors[field] && <span className="modal-field-error">{errors[field]}</span>}
            </div>
          ))}

          <div className="modal-actions">
            <button type="button" className="modal-cancel" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" className="modal-submit">
              Добавить
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
