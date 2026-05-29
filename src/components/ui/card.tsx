import type { ReactNode } from 'react';

type CardProps = {
  title?: string;
  children: ReactNode;
  className?: string;
};

export function Card({ title, children, className = '' }: CardProps) {
  return (
    <section className={`rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-6 shadow-soft ${className}`}>
      {title ? <h2 className="mb-4 text-lg font-semibold text-[color:var(--text)]">{title}</h2> : null}
      {children}
    </section>
  );
}
