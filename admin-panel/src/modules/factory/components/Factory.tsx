import { useMemo, useState } from 'react';
import { Camera, Images, Menu, Pencil, Trash2 } from 'lucide-react';
import type { AdminData, FactoryImage } from '../../../types';
import { money } from '../../../utils/format';
import { EmptyState, SectionCard } from '../../../components/ui';

interface FactoryProps {
  data: AdminData;
  openEdit: (section: 'factory', item: FactoryImage) => void;
  removeItem: (section: 'factory', id: number) => void;
  loading?: boolean; error?: string | null; onRetry?: () => void;
}

export default function Factory({ data, openEdit, removeItem, loading = false, error, onRetry }: FactoryProps) {
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const rows = useMemo(() => data.factory.filter((image) => filter === 'all' || (filter === 'active' ? image.active : !image.active)).sort((a, b) => a.order - b.order), [data.factory, filter]);

  if (loading) return <div className="empty-state">در حال دریافت تصاویر کارخانه...</div>;
  if (error) return <div className="empty-state"><b>دریافت تصاویر ناموفق بود.</b><p>{error}</p><button type="button" className="btn btn-outline" onClick={onRetry}>تلاش مجدد</button></div>;

  return (
    <>
      <div className="content-summary"><div><b>{money(data.factory.length)} تصویر</b><span>در گالری کارخانه</span></div><div className="summary-chips"><span><i className="green-dot" />{money(data.factory.filter((image) => image.active).length)} نمایش در سایت</span><span><i className="gray-dot" />{money(data.factory.filter((image) => !image.active).length)} مخفی</span></div></div>
      <SectionCard className="gallery-card">
        <div className="gallery-toolbar">
          <div className="filter-tabs"><button type="button" className={filter === 'all' ? 'selected' : ''} onClick={() => setFilter('all')}>همه تصاویر</button><button type="button" className={filter === 'active' ? 'selected' : ''} onClick={() => setFilter('active')}>فعال</button><button type="button" className={filter === 'inactive' ? 'selected' : ''} onClick={() => setFilter('inactive')}>مخفی</button></div>
          <div className="view-toggle"><button type="button" className={view === 'grid' ? 'active' : ''} onClick={() => setView('grid')} aria-label="نمایش شبکه‌ای"><Images size={16} /></button><button type="button" className={view === 'list' ? 'active' : ''} onClick={() => setView('list')} aria-label="نمایش فهرستی"><Menu size={16} /></button></div>
        </div>
        <div className={`gallery-grid ${view === 'list' ? 'gallery-list' : ''}`}>
          {rows.map((image) => (
            <div className="gallery-item" key={image.id}>
              <div className="gallery-image">{image.image ? <img src={image.image} alt={image.title} loading="lazy" decoding="async" /> : <div className="gallery-fallback"><Camera size={28} /></div>}
                <div className="gallery-overlay"><button type="button" className="icon-btn" aria-label={`ویرایش ${image.title}`} onClick={() => openEdit('factory', image)}><Pencil size={16} /></button><button type="button" className="icon-btn danger-hover" aria-label={`حذف ${image.title}`} onClick={() => removeItem('factory', image.id)}><Trash2 size={16} /></button></div>
              </div>
              <div className="gallery-info"><div><b>{image.title}</b><small>ترتیب نمایش: {money(image.order)}</small></div><span className={`status ${image.active ? 'success' : 'muted'}`}>{image.active ? 'فعال' : 'مخفی'}</span></div>
            </div>
          ))}
        </div>
        {rows.length === 0 && <EmptyState title="تصویری وجود ندارد" text="برای این فیلتر تصویری ثبت نشده است." />}
      </SectionCard>
      <div className="hint-box"><Camera size={17} /><span>تصاویر این بخش در گالری کارخانه وب‌سایت نمایش داده می‌شوند. برای نمایش صحیح، تصویر افقی یا مربعی با کیفیت مناسب انتخاب کنید.</span></div>
    </>
  );
}
