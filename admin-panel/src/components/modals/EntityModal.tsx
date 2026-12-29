import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { AdminData, ContentSection, EntityDraft, EntityModalState } from '../../types';
import CategoryForm from './forms/CategoryForm';
import FactoryImageForm from './forms/FactoryImageForm';
import NewsForm from './forms/NewsForm';
import ProductForm from './forms/ProductForm';

interface EntityModalProps {
  modal: EntityModalState;
  data: AdminData;
  onClose: () => void;
  onSave: (section: ContentSection, item: EntityDraft) => void | Promise<void>;
  onError: (message: string) => void;
}

const TITLES: Record<ContentSection, string> = {
  products: 'محصول',
  categories: 'دسته‌بندی',
  news: 'خبر و مقاله',
  factory: 'تصویر کارخانه',
};

export default function EntityModal({ modal, data, onClose, onSave, onError }: EntityModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const editing = modal.type === 'edit';
  const title = `${editing ? 'ویرایش' : 'افزودن'} ${TITLES[modal.section]}`;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key === 'Tab') {
        const focusable = document.querySelectorAll<HTMLElement>('.entity-modal button:not([disabled]), .entity-modal input:not([disabled]), .entity-modal select:not([disabled]), .entity-modal textarea:not([disabled])');
        const first = focusable.item(0);
        const last = focusable.item(focusable.length - 1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const renderForm = () => {
    switch (modal.section) {
      case 'products':
        return <ProductForm initial={modal.type === 'edit' ? modal.item : undefined} data={data} onSave={(item) => onSave('products', item)} onCancel={onClose} onError={onError} />;
      case 'categories':
        return <CategoryForm initial={modal.type === 'edit' ? modal.item : undefined} onSave={(item) => onSave('categories', item)} onCancel={onClose} onError={onError} />;
      case 'news':
        return <NewsForm initial={modal.type === 'edit' ? modal.item : undefined} onSave={(item) => onSave('news', item)} onCancel={onClose} onError={onError} />;
      case 'factory':
        return <FactoryImageForm initial={modal.type === 'edit' ? modal.item : undefined} nextOrder={data.factory.length + 1} onSave={(item) => onSave('factory', item)} onCancel={onClose} onError={onError} />;
      default:
        return null;
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="entity-modal" role="dialog" aria-modal="true" aria-labelledby="entity-modal-title">
        <div className="modal-head">
          <div><span className="modal-kicker">مدیریت محتوا</span><h2 id="entity-modal-title">{title}</h2><p>اطلاعات موردنظر را وارد و ذخیره کنید.</p></div>
          <button ref={closeButtonRef} type="button" className="icon-btn" onClick={onClose} aria-label="بستن پنجره"><X size={20} /></button>
        </div>
        <div className="modal-body">{renderForm()}</div>
      </section>
    </div>
  );
}
