import { useMemo } from 'react';
import { ChevronLeft, CircleCheck, Layers3, Package, Pencil, RefreshCw, Trash2 } from 'lucide-react';
import type { AdminData, Category } from '../../../types';
import { money } from '../../../utils/format';
import { matchesSearch } from '../../../utils/search';
import { EmptyState, SectionCard, StatCard } from '../../../components/ui';

interface CategoriesProps {
  data: AdminData;
  search: string;
  openEdit: (section: 'categories', item: Category) => void;
  removeItem: (section: 'categories', id: number) => void;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export default function Categories({ data, search, openEdit, removeItem, loading, error, onRetry }: CategoriesProps) {
  const rows = useMemo(() => data.categories.filter((category) => matchesSearch([category.name, category.description, category.slug], search)), [data.categories, search]);

  return (
    <>
      {loading && <div className="empty-state" role="status">در حال دریافت دسته‌بندی‌ها از دیتابیس...</div>}
      {error && <div className="empty-state" role="alert"><b>دریافت اطلاعات ناموفق بود.</b><p>{error}</p><button type="button" className="btn btn-outline btn-sm" onClick={onRetry}><RefreshCw size={14} /> تلاش مجدد</button></div>}
      {!loading && !error && <>
      <div className="stats-grid compact-stats">
        <StatCard icon={Layers3} label="کل دسته‌بندی‌ها" value={money(data.categories.length)} change="ساختار محتوا" detail="گروه‌های محصولات" tone="olive" />
        <StatCard icon={Package} label="محصولات دسته‌بندی‌شده" value={money(data.products.filter((product) => product.categoryId).length)} change="متصل به گروه" detail="از کل محصولات" />
        <StatCard icon={CircleCheck} label="دسته‌بندی فعال" value={money(data.categories.filter((category) => category.active).length)} change="قابل نمایش" detail="در وب‌سایت" tone="peach" />
      </div>
      <div className="category-grid">
        {rows.map((category, index) => (
          <SectionCard className="category-card" key={category.id}>
            <div className={`category-art ${category.color || ['sand', 'peach', 'olive', 'rose'][index % 4]}`}>
              <div className="category-art-shape">{category.image ? <img src={category.image} alt={category.name} loading="lazy" /> : <Layers3 size={34} />}</div><span className="category-id">گروه {String(index + 1).padStart(2, '0')}</span>
              <div className="category-card-actions"><button type="button" className="icon-btn" aria-label={`ویرایش ${category.name}`} onClick={() => openEdit('categories', category)}><Pencil size={15} /></button><button type="button" className="icon-btn danger-hover" aria-label={`حذف ${category.name}`} onClick={() => removeItem('categories', category.id)}><Trash2 size={15} /></button></div>
            </div>
            <div className="category-info">
              <div><h3>{category.name}</h3><span className="slug-text">/{category.slug}</span></div>
              <span className={`status ${category.active ? 'success' : 'muted'}`}>{category.active ? 'فعال' : 'غیرفعال'}</span>
              <p>{category.description || 'توضیحاتی ثبت نشده است.'}</p>
              <div className="category-bottom"><span><Package size={14} />{money(data.products.filter((product) => product.categoryId === category.id).length)} محصول</span><button type="button" className="text-action" onClick={() => openEdit('categories', category)}>ویرایش <ChevronLeft size={14} /></button></div>
            </div>
          </SectionCard>
        ))}
      </div>
      {rows.length === 0 && <EmptyState title="دسته‌بندی‌ای پیدا نشد" text="عبارت جستجو را تغییر دهید." />}
      </>}
    </>
  );
}
