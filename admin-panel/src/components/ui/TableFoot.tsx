import { ChevronLeft } from 'lucide-react';
import { money } from '../../utils/format';

export function TableFoot({ count }: { count: number }) {
  return (
    <div className="table-foot">
      <span>نمایش {money(count)} مورد</span>
      <div><button type="button" disabled aria-label="صفحه قبل"><ChevronLeft className="flip" size={15} /></button><span>۱</span><button type="button" disabled aria-label="صفحه بعد"><ChevronLeft size={15} /></button></div>
    </div>
  );
}
