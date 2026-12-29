import { useState, type FormEvent } from 'react';
import type { AdminData, Product } from '../../../types';
import ImagePicker from './ImagePicker';

interface ProductFormProps {
  initial?: Product;
  data: AdminData;
  onSave: (value: Omit<Product, 'id'> | Product) => void | Promise<void>;
  onCancel: () => void;
  onError: (message: string) => void;
}

export default function ProductForm({ initial, data, onSave, onCancel, onError }: ProductFormProps) {
  const [form, setForm] = useState<Omit<Product, 'id'>>(() => initial
    ? { ...initial }
    : { name: '', categoryId: data.categories[0]?.id ?? 0, shortDesc: '', fullDesc: '', featured: false, active: true, image: '', createdAt: new Date().toLocaleDateString('fa-IR') });

  const update = <K extends keyof Omit<Product, 'id'>>(key: K, value: Omit<Product, 'id'>[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.name.trim()) return onError('نام محصول را وارد کنید.');
    if (!data.categories.some((category) => category.id === Number(form.categoryId))) return onError('برای محصول یک دسته‌بندی معتبر انتخاب کنید.');
    if (!form.image) return onError('برای محصول تصویر انتخاب کنید.');
    void Promise.resolve(onSave({ ...form, name: form.name.trim(), categoryId: Number(form.categoryId), shortDesc: form.shortDesc.trim(), fullDesc: form.fullDesc.trim() })).catch((error: unknown) => onError(error instanceof Error ? error.message : 'ذخیره محصول ناموفق بود.'));
  };

  return (
    <form onSubmit={submit}>
      <div className="form-field"><label htmlFor="product-name">نام محصول <i>*</i></label><input id="product-name" required maxLength={120} value={form.name} onChange={(event) => update('name', event.target.value)} placeholder="مثلاً پسته اکبری" /></div>
      <div className="form-field"><label htmlFor="product-category">دسته‌بندی <i>*</i></label><select id="product-category" required disabled={data.categories.length === 0} value={form.categoryId || ''} onChange={(event) => update('categoryId', Number(event.target.value))}><option value="" disabled>انتخاب دسته‌بندی</option>{data.categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>{data.categories.length === 0 && <small>ابتدا یک دسته‌بندی ایجاد کنید.</small>}</div>
      <div className="form-field full"><label htmlFor="product-short">توضیح کوتاه</label><input id="product-short" maxLength={220} value={form.shortDesc} onChange={(event) => update('shortDesc', event.target.value)} placeholder="توضیح کوتاه محصول برای کارت محصول" /></div>
      <div className="form-field full"><label htmlFor="product-full">توضیحات کامل</label><textarea id="product-full" rows={4} maxLength={5000} value={form.fullDesc} onChange={(event) => update('fullDesc', event.target.value)} placeholder="توضیحات کامل محصول..." /></div>
      <div className="form-field full"><label>تصویر محصول</label><ImagePicker value={form.image} onChange={(value) => update('image', value)} onError={onError} /></div>
      <div className="form-check-row">
        <label className="check-label"><input type="checkbox" checked={form.featured} onChange={(event) => update('featured', event.target.checked)} /> نمایش در محصولات منتخب</label>
        <label className="check-label"><input type="checkbox" checked={form.active} onChange={(event) => update('active', event.target.checked)} /> محصول فعال باشد</label>
      </div>
      <div className="modal-foot"><button type="button" className="btn btn-outline" onClick={onCancel}>انصراف</button><button type="submit" className="btn btn-primary">ذخیره محصول</button></div>
    </form>
  );
}
