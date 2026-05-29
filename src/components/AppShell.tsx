"use client";

import Link from 'next/link';
import { useMemo } from 'react';
import { usePathname } from 'next/navigation';
import Breadcrumbs from './Breadcrumbs';

const navItems = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/admin/users', label: 'Utenti' },
  { href: '/settings', label: 'Impostazioni' },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const active = useMemo(() => navItems.find((item) => pathname.startsWith(item.href)), [pathname]);
  const minimal = ['/login', '/register', '/reset', '/'].includes(pathname);
  const fullWidth = pathname.startsWith('/dashboard');

  if (minimal) {
    return (
      <div className="min-h-screen bg-[color:var(--bg)] text-[color:var(--text)]">
        <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">{children}</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[color:var(--bg)] text-[color:var(--text)]">
      <header className="border-b border-[color:var(--border)] bg-[color:var(--surface)]/95 backdrop-blur-sm">
        <div className={`${fullWidth ? 'w-full' : 'mx-auto max-w-[1400px]'} flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6`}>
          <div className="flex items-center gap-3">
            <div className="text-sm font-semibold uppercase tracking-[0.24em] text-[color:var(--accent)]">SPORTRIC</div>
            <p className="text-sm text-[color:var(--muted)]">Sports Intelligence</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-2xl px-3 py-2 transition ${pathname.startsWith(item.href) ? 'bg-[color:var(--surface-soft)] text-[color:var(--text)]' : 'text-[color:var(--muted)] hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--text)]'}`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </header>
      <main className={`${fullWidth ? 'w-full flex flex-col gap-6 px-4 py-6 sm:px-6' : 'mx-auto flex max-w-[1400px] flex-col gap-6 px-4 py-6 sm:px-6'}`}>
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-[color:var(--text)]">{active?.label || 'Pannello'}</h1>
            <Breadcrumbs />
          </div>
        </div>
        <div>{children}</div>
      </main>
    </div>
  );
}
