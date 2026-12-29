import type { PropsWithChildren } from 'react';

interface SectionCardProps extends PropsWithChildren {
  className?: string;
  id?: string;
}

export function SectionCard({ children, className = '', id }: SectionCardProps) {
  return <section id={id} className={`surface-card ${className}`.trim()}>{children}</section>;
}
