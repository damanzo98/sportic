"use client";

import Link from 'next/link';
import { useMemo } from 'react';
import { usePathname } from 'next/navigation';

export default function Breadcrumbs() {
  const pathname = usePathname();
  const crumbs = useMemo(() => {
    const parts = pathname.split('/').filter(Boolean);
    return parts.map((part, index) => {
      const href = '/' + parts.slice(0, index + 1).join('/');
      return { label: part === 'admin' ? 'Admin' : part === 'dashboard' ? 'Dashboard' : part.replace(/-/g, ' '), href };
    });
  }, [pathname]);

  if (crumbs.length === 0) {
    return <div className="text-sm text-[color:var(--muted)]">Home</div>;
  }

  return (
    <nav className="flex flex-wrap items-center gap-2 text-sm text-[color:var(--muted)]" aria-label="Breadcrumb">
      <Link href="/" className="text-[color:var(--text)]/70 hover:text-[color:var(--text)]">Home</Link>
      {crumbs.map((crumb, index) => (
        <span key={crumb.href} className="inline-flex items-center gap-2 text-[color:var(--muted)]">
          <span aria-hidden="true">/</span>
          {index === crumbs.length - 1 ? (
            <span className="font-medium text-[color:var(--text)]">{crumb.label}</span>
          ) : (
            <Link href={crumb.href} className="text-[color:var(--text)]/80 hover:text-[color:var(--accent)]">{crumb.label}</Link>
          )}
        </span>
      ))}
    </nav>
  );
}
