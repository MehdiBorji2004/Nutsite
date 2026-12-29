import { useEffect, useMemo, useState } from 'react';
import { Check, CheckCheck, MessageSquareText, Phone, Trash2 } from 'lucide-react';
import type { AdminData } from '../../../types';
import type { MessageSummary } from '../../../services/message.service';
import { money } from '../../../utils/format';
import { matchesSearch } from '../../../utils/search';
import { EmptyState, SectionCard, StatCard } from '../../../components/ui';

interface MessagesProps {
  data: AdminData;
  search: string;
  markRead: (id: number) => void;
  removeItem: (section: 'messages', id: number) => void;
  summary: MessageSummary;
  loading: boolean;
  error: string | null;
  page: number;
  pageCount: number;
  onPageChange: (page: number, search: string, filter: 'all' | 'unread' | 'read') => void;
  onQueryChange: (search: string, filter: 'all' | 'unread' | 'read') => void;
  onRetry: (page: number, search: string, filter: 'all' | 'unread' | 'read') => void;
}

export default function Messages({ data, search, markRead, removeItem, summary, loading, error, page, pageCount, onPageChange, onQueryChange, onRetry }: MessagesProps) {
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  useEffect(() => {
    onQueryChange(search, filter);
  }, [filter, onQueryChange, search]);
  const rows = useMemo(() => data.messages.filter((message) =>
    matchesSearch([message.name, message.phone, message.message], search)
    && (filter === 'all' || (filter === 'unread' ? !message.read : message.read))), [data.messages, filter, search]);

  return (
    <>
      <div className="stats-grid compact-stats">
        <StatCard icon={MessageSquareText} label="کل پیام‌ها" value={money(summary.total)} change="دریافتی" detail="از فرم تماس سایت" />
        <StatCard icon={MessageSquareText} label="خوانده‌نشده" value={money(summary.unread)} change="نیازمند بررسی" detail="پیام جدید" tone="peach" />
        <StatCard icon={CheckCheck} label="بررسی‌شده" value={money(summary.read)} change="بررسی‌شده" detail="پیام خوانده‌شده" tone="olive" />
      </div>
      <SectionCard className="table-card">
        <div className="message-toolbar"><div className="filter-tabs"><button type="button" className={filter === 'all' ? 'selected' : ''} onClick={() => setFilter('all')}>همه پیام‌ها <span>{money(summary.total)}</span></button><button type="button" className={filter === 'unread' ? 'selected' : ''} onClick={() => setFilter('unread')}>خوانده‌نشده <span>{money(summary.unread)}</span></button><button type="button" className={filter === 'read' ? 'selected' : ''} onClick={() => setFilter('read')}>خوانده‌شده</button></div></div>
        {error && <div className="api-state api-error" role="alert"><b>دریافت پیام‌ها انجام نشد</b><p>{error}</p><button type="button" className="btn btn-outline" onClick={() => onRetry(page, search, filter)}>تلاش مجدد</button></div>}
        {loading && <div className="api-state" role="status">در حال دریافت پیام‌ها از سرور...</div>}
        {!error && !loading && <div className="message-list">
          {rows.map((message) => (
            <article className={`message-row ${!message.read ? 'message-unread' : ''}`} key={message.id}>
              <div className="avatar message-avatar">{message.name.slice(0, 1)}</div>
              <div className="message-content">
                <div className="message-heading"><div><b>{message.name}</b>{!message.read && <span className="new-tag">جدید</span>}</div><span>{message.date}</span></div>
                <p>{message.message}</p>
                <div className="message-contact"><span><Phone size={13} />{message.phone || 'شماره ثبت نشده'}</span><button type="button" className="text-action" onClick={() => markRead(message.id)} disabled={message.read}>{message.read ? 'خوانده‌شده' : <><Check size={13} /> علامت‌گذاری به‌عنوان خوانده‌شده</>}</button></div>
              </div>
              <button type="button" className="icon-btn danger-hover" onClick={() => removeItem('messages', message.id)} aria-label={`حذف پیام ${message.name}`}><Trash2 size={16} /></button>
            </article>
          ))}
        </div>}
        {!error && !loading && rows.length === 0 && <EmptyState title="پیامی پیدا نشد" text="در این فیلتر پیامی برای نمایش وجود ندارد." />}
        {!error && !loading && <div className="table-foot">
          <span>نمایش {money(rows.length)} مورد از {money(summary.total)} پیام</span>
          <div><button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1, search, filter)} aria-label="صفحه قبل">‹</button><span>{money(page)} از {money(pageCount)}</span><button type="button" disabled={page >= pageCount} onClick={() => onPageChange(page + 1, search, filter)} aria-label="صفحه بعد">›</button></div>
        </div>}
      </SectionCard>
    </>
  );
}
