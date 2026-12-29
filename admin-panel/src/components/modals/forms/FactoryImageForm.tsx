import { useState, type FormEvent } from 'react';
import type { FactoryImage } from '../../../types';
import ImagePicker from './ImagePicker';

interface FactoryImageFormProps {
  initial?: FactoryImage;
  nextOrder: number;
  onSave: (value: Omit<FactoryImage, 'id'> | FactoryImage) => void;
  onCancel: () => void;
  onError: (message: string) => void;
}

export default function FactoryImageForm({ initial, nextOrder, onSave, onCancel, onError }: FactoryImageFormProps) {
  const [form, setForm] = useState<Omit<FactoryImage, 'id'>>(() => initial
    ? { ...initial }
    : { title: '', image: '', active: true, order: nextOrder });
  const update = <K extends keyof Omit<FactoryImage, 'id'>>(key: K, value: Omit<FactoryImage, 'id'>[K]) => setForm((current) => ({ ...current, [key]: value }));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.title.trim()) return onError('عنوان تصویر را وارد کنید.');
    if (!form.image) return onError('برای ثبت تصویر کارخانه، یک فایل تصویر انتخاب کنید.');
    onSave({ ...form, title: form.title.trim(), order: Math.max(1, Math.floor(Number(form.order) || 1)) });
  };

  return (
    <form onSubmit={submit}>
      <div className="form-field full"><label htmlFor="factory-title">عنوان تصویر <i>*</i></label><input id="factory-title" required maxLength={120} value={form.title} onChange={(event) => update('title', event.target.value)} placeholder="مثلاً فضای تولید و فرآوری" /></div>
      <div className="form-field full"><label>فایل تصویر</label><ImagePicker value={form.image} onChange={(value) => update('image', value)} onError={onError} /></div>
      <div className="form-field"><label htmlFor="factory-order">ترتیب نمایش</label><input id="factory-order" type="number" min={1} max={9999} value={form.order} onChange={(event) => update('order', Number(event.target.value))} /></div>
      <div className="form-field"><label htmlFor="factory-status">وضعیت نمایش</label><select id="factory-status" value={form.active ? 'active' : 'inactive'} onChange={(event) => update('active', event.target.value === 'active')}><option value="active">نمایش در سایت</option><option value="inactive">مخفی</option></select></div>
      <div className="modal-foot"><button type="button" className="btn btn-outline" onClick={onCancel}>انصراف</button><button type="submit" className="btn btn-primary">ذخیره تصویر</button></div>
    </form>
  );
}
