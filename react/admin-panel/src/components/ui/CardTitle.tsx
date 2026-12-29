import type { ReactNode } from 'react';

interface CardTitleProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function CardTitle({ title, subtitle, action }: CardTitleProps) {
  return (
    <div className="card-title-row">
      <div>
        <h3>{title}</h3>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
