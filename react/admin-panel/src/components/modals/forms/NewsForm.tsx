import { useState, type FormEvent } from 'react';
import type { NewsItem } from '../../../types';
import ImagePicker from './ImagePicker';
import NewsGalleryPicker from './NewsGalleryPicker';

interface NewsFormProps {
  initial?: NewsItem;
  onSave: (value: Omit<NewsItem, 'id'> | NewsItem) => void;
  onCancel: () => void;
  onError: (message: string) => void;
}

function getTodayInputValue(): string {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}

export default function NewsForm({ initial, onSave, onCancel, onError }: NewsFormProps) {
  const [form, setForm] = useState<Omit<NewsItem, 'id'>>(() => initial
    ? { ...initial, publishedAt: initial.publishedAt || getTodayInputValue(), removeCover: false }
    : {
      title: '',
      summary: '',
      body: '',
      published: false,
      date: new Date().toLocaleDateString('fa-IR'),
      publishedAt: getTodayInputValue(),
      cover: '',
      gallery: 0,
      galleryImages: [],
      newGalleryImages: [],
      removedGalleryImageIds: [],
      removeCover: false,
    });

  const update = <K extends keyof Omit<NewsItem, 'id'>>(key: K, value: Omit<NewsItem, 'id'>[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const updateCover = (value: string) => {
    update('cover', value);
    update('removeCover', Boolean(initial?.cover && !value));
  };

  const addGalleryImages = (images: string[]) => {
    setForm((current) => ({
      ...current,
      newGalleryImages: [...(current.newGalleryImages || []), ...images],
      gallery: (current.galleryImages || []).length + (current.newGalleryImages || []).length + images.length,
    }));
  };

  const removeExistingGalleryImage = (id: number) => {
    setForm((current) => {
      const galleryImages = (current.galleryImages || []).filter((image) => image.id !== id);
      return {
        ...current,
        galleryImages,
        removedGalleryImageIds: [...(current.removedGalleryImageIds || []), id],
        gallery: galleryImages.length + (current.newGalleryImages || []).length,
      };
    });
  };

  const removeNewGalleryImage = (index: number) => {
    setForm((current) => {
      const newGalleryImages = (current.newGalleryImages || []).filter((_, itemIndex) => itemIndex !== index);
      return {
        ...current,
        newGalleryImages,
        gallery: (current.galleryImages || []).length + newGalleryImages.length,
      };
    });
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.title.trim()) return onError('عنوان خبر را وارد کنید.');
    if (!form.publishedAt) return onError('تاریخ انتشار را انتخاب کنید.');

    onSave({
      ...form,
      title: form.title.trim(),
      summary: form.summary.trim(),
      body: form.body.trim(),
      gallery: (form.galleryImages || []).length + (form.newGalleryImages || []).length,
    });
  };

  return (
    <form onSubmit={submit}>
      <div className="form-field full">
        <label htmlFor="news-title">عنوان خبر <i>*</i></label>
        <input id="news-title" required maxLength={180} value={form.title}
          onChange={(event) => update('title', event.target.value)} placeholder="عنوان خبر یا مقاله" />
      </div>

      <div className="form-field full">
        <label htmlFor="news-summary">خلاصه خبر</label>
        <textarea id="news-summary" rows={2} maxLength={260} value={form.summary}
          onChange={(event) => update('summary', event.target.value)} placeholder="خلاصه‌ای کوتاه برای نمایش در لیست اخبار" />
      </div>

      <div className="form-field full">
        <label htmlFor="news-body">متن خبر</label>
        <textarea id="news-body" rows={7} maxLength={20000} value={form.body}
          onChange={(event) => update('body', event.target.value)} placeholder="متن کامل خبر یا مقاله..." />
      </div>

      <div className="form-field">
        <label htmlFor="news-date">تاریخ انتشار</label>
        <input id="news-date" type="date" required value={form.publishedAt || getTodayInputValue()}
          onChange={(event) => update('publishedAt', event.target.value)} />
      </div>

      <div className="form-field">
        <label>تصاویر گالری</label>
        <input value={`${(form.galleryImages || []).length + (form.newGalleryImages || []).length} تصویر`} readOnly aria-readonly="true" />
      </div>

      <div className="form-field full">
        <label>تصویر شاخص</label>
        <ImagePicker value={form.cover} onChange={updateCover} onError={onError} />
      </div>

      <div className="form-field full">
        <label>گالری تصاویر خبر</label>
        <NewsGalleryPicker
          images={form.galleryImages || []}
          newImages={form.newGalleryImages || []}
          onAdd={addGalleryImages}
          onRemoveExisting={removeExistingGalleryImage}
          onRemoveNew={removeNewGalleryImage}
          onError={onError}
        />
      </div>

      <div className="form-check-row">
        <label className="check-label">
          <input type="checkbox" checked={form.published}
            onChange={(event) => update('published', event.target.checked)} />
          انتشار خبر در وب‌سایت
        </label>
      </div>

      <div className="modal-foot">
        <button type="button" className="btn btn-outline" onClick={onCancel}>انصراف</button>
        <button type="submit" className="btn btn-primary">ذخیره خبر</button>
      </div>
    </form>
  );
}
