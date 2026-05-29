"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { logoutUser } from "@/lib/auth";

const sections = [
  { id: "dashboard", label: "Dashboard", href: "/dashboard" },
  { id: "rosa", label: "Rosa", href: "/dashboard/rosa" },
  { id: "prevenzione", label: "Prevenzione", href: "/dashboard/prevenzione" },
  { id: "medical", label: "Medical", href: "/dashboard/medical" },
  { id: "performance", label: "Performance", href: "/dashboard/performance" },
  { id: "hub", label: "Hub", href: "/dashboard/hub" },
];

export default function Sidebar() {
  const router = useRouter();

  return (
    <aside className="hidden xl:flex min-h-screen w-[260px] flex-col rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-6 shadow-soft">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.28em] text-[color:var(--muted)]">SPORTRIC</p>
        <h1 className="mt-2 text-xl font-semibold text-[color:var(--text)]">Command Center</h1>
      </div>

      <nav className="space-y-2">
        {sections.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="block rounded-2xl border border-[color:var(--border)] px-4 py-3 text-sm font-semibold text-[color:var(--text)] transition hover:bg-[color:var(--surface-soft)]"
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="mt-auto pt-6">
        <button
          type="button"
          onClick={() => {
            logoutUser();
            router.push("/");
          }}
          className="w-full rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] px-4 py-3 text-sm font-semibold text-[color:var(--text)] transition hover:bg-[color:var(--surface)]"
        >
          Disconnetti
        </button>
      </div>
    </aside>
  );
}
