import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { MoreHorizontal, TrendingUp } from 'lucide-react';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  change: string;
  detail: string;
  tone?: 'gold' | 'olive' | 'peach' | 'rose';
}

export function StatCard({ icon: Icon, label, value, change, detail, tone = 'gold' }: StatCardProps) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={20} /></div>
      <div className="stat-topline"><span>{label}</span><MoreHorizontal size={18} /></div>
      <div className="stat-value">{value}</div>
      <div className="stat-bottom">
        <span className="stat-change"><TrendingUp size={13} />{change}</span>
        <span>{detail}</span>
      </div>
      <div className={`stat-watermark ${tone}`}><Icon size={68} /></div>
    </div>
  );
}
