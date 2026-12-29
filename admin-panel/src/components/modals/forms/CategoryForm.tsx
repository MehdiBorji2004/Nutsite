import { useState, type FormEvent } from 'react';
import type { Category } from '../../../types';
import ImagePicker from './ImagePicker';

interface CategoryFormProps {
  initial?: Category;
  onSave: (value: Omit<Category, 'id'> | Category) => void | Promise<void>;
  onCancel: () => void;
  onError: (message: string) => void;
}

export default function CategoryForm({ initial, onSave, onCancel, onError }: CategoryFormProps) {
  const [form, setForm] = useState<Omit<Category, 'id'>>(() => initial
    ? { ...initial }
    : { name: '', slug: '', description: '', active: true, color: 'sand', image: '' });
  const update = <K extends keyof Omit<Category, 'id'>>(key: K, value: Omit<Category, 'id'>[K]) => setForm((current) => ({ ...current, [key]: value }));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = form.name.trim();
    const slug = (form.slug.trim() || name.toLowerCase().replace(/\s+/g, '-')).replace(/[^\p{L}\p{N}-]/gu, '');
    if (!name) return onError('نام دسته‌بندی را وارد کنید.');
    if (!slug) return onError('شناسه دسته‌بندی معتبر نیست.');
    void Promise.resolve(onSave({ ...form, name, slug, description: form.description.trim(), removeImage: form.image === '' && Boolean(initial?.image) })).catch((error: unknown) => onError(error instanceof Error ? error.message : 'ذخیره دسته‌بندی ناموفق بود.'));
  };

  return (
    <form onSubmit={submit}>
      <div className="form-field"><label htmlFor="category-name">نام دسته‌بندی <i>*</i></label><input id="category-name" required maxLength={120} value={form.name} onChange={(event) => update('name', event.target.value)} placeholder="نام دسته‌بندی" /></div>
      <div className="form-field"><label htmlFor="category-slug">شناسه (Slug)</label><input id="category-slug" dir="ltr" maxLength={100} value={form.slug} onChange={(event) => update('slug', event.target.value)} placeholder="category-name" /></div>
      <div className="form-field full"><label htmlFor="category-description">توضیحات</label><textarea id="category-description" rows={3} maxLength={500} value={form.description} onChange={(event) => update('description', event.target.value)} placeholder="توضیح کوتاهی درباره این دسته‌بندی" /></div>
      <div className="form-field full"><label>تصویر دسته‌بندی</label><ImagePicker value={form.image || ''} onChange={(value) => update('image', value)} onError={onError} /></div>
      <div className="form-field"><label htmlFor="category-color">رنگ نمایشی</label><select id="category-color" value={form.color} onChange={(event) => update('color', event.target.value as Category['color'])}><option value="sand">کرم</option><option value="peach">هلویی</option><option value="olive">زیتونی</option><option value="rose">صورتی</option></select></div>
      <div className="form-field"><label htmlFor="category-status">وضعیت</label><select id="category-status" value={form.active ? 'active' : 'inactive'} onChange={(event) => update('active', event.target.value === 'active')}><option value="active">فعال</option><option value="inactive">غیرفعال</option></select></div>
      <div className="modal-foot"><button type="button" className="btn btn-outline" onClick={onCancel}>انصراف</button><button type="submit" className="btn btn-primary">ذخیره دسته‌بندی</button></div>
    </form>
  );
}
