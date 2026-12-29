import { useMemo, useState } from 'react';
import { CalendarDays, Images, ListFilter, Newspaper, Pencil, RefreshCw, Trash2 } from 'lucide-react';
import type { AdminData, NewsItem } from '../../../types';
import { money } from '../../../utils/format';
import { matchesSearch, normalizeSearch } from '../../../utils/search';
import { EmptyState, SectionCard } from '../../../components/ui';

interface NewsProps {
  data: AdminData;
  search: string;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  openEdit: (section: 'news', item: NewsItem) => void;
  removeItem: (section: 'news', id: number) => void;
}

export default function News({ data, search, loading, error, onRetry, openEdit, removeItem }: NewsProps) {
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');
  const rows = useMemo(() => data.news.filter((item) => matchesSearch([item.title, item.summary, item.body], search)
    && (filter === 'all' || (filter === 'published' ? item.published : !item.published)))
    .sort((left, right) => normalizeSearch(right.date).localeCompare(normalizeSearch(left.date))), [data.news, filter, search]);

  return (
    <>
      <div className="content-summary">
        <div><b>{money(data.news.length)} خبر و مقاله</b><span>محتوای خبری وب‌سایت</span></div>
        <div className="summary-chips">
          <span><i className="green-dot" />{money(data.news.filter((item) => item.published).length)} منتشرشده</span>
          <span><i className="gold-dot-small" />{money(data.news.filter((item) => !item.published).length)} پیش‌نویس</span>
        </div>
      </div>

      <div className="news-filter-row">
        <div className="filter-tabs">
          <button type="button" className={filter === 'all' ? 'selected' : ''} onClick={() => setFilter('all')}>همه <span>{money(data.news.length)}</span></button>
          <button type="button" className={filter === 'published' ? 'selected' : ''} onClick={() => setFilter('published')}>منتشرشده</button>
          <button type="button" className={filter === 'draft' ? 'selected' : ''} onClick={() => setFilter('draft')}>پیش‌نویس</button>
        </div>
        <span className="muted-text"><ListFilter size={14} /> مرتب‌سازی بر اساس تاریخ</span>
      </div>

      {loading && <div className="empty-state" role="status">در حال دریافت اخبار از دیتابیس...</div>}
      {error && (
        <div className="empty-state" role="alert">
          <b>دریافت اخبار با خطا مواجه شد.</b>
          <p>{error}</p>
          <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}><RefreshCw size={14} /> تلاش مجدد</button>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="news-list">
            {rows.map((item, index) => (
              <SectionCard className="news-card" key={item.id}>
                <div className={`news-cover cover-${index % 3}`}>
                  {item.cover
                    ? <img src={item.cover} alt={item.title} loading="lazy" decoding="async" />
                    : <div className="cover-placeholder"><Newspaper size={34} /><span>آقامحمدزاده</span></div>}
                </div>
                <div className="news-body">
                  <div className="news-meta">
                    <span><CalendarDays size={13} />{item.date}</span>
                    <span className={`status ${item.published ? 'success' : 'warning'}`}>{item.published ? 'منتشرشده' : 'پیش‌نویس'}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.summary || 'برای این خبر خلاصه‌ای ثبت نشده است.'}</p>
                  <div className="news-footer">
                    <span><Images size={14} />{money(item.gallery || 0)} تصویر گالری</span>
                    <div className="row-actions">
                      <button type="button" className="icon-btn" aria-label={`ویرایش ${item.title}`} onClick={() => openEdit('news', item)}><Pencil size={16} /></button>
                      <button type="button" className="icon-btn danger-hover" aria-label={`حذف ${item.title}`} onClick={() => removeItem('news', item.id)}><Trash2 size={16} /></button>
                    </div>
                  </div>
                </div>
              </SectionCard>
            ))}
          </div>
          {rows.length === 0 && <EmptyState title="خبری پیدا نشد" text="فیلتر یا عبارت جستجو را تغییر دهید." />}
        </>
      )}
    </>
  );
}
