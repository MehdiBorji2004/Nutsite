import { SearchX } from 'lucide-react';

export function EmptyState({ title, text }: { title: string; text: string }) {
  return <div className="empty-state"><div><SearchX size={24} /></div><b>{title}</b><p>{text}</p></div>;
}
