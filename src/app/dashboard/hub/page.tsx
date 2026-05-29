"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import MetricHelp from "@/components/MetricHelp";
import { isAuthenticated } from "@/lib/auth";

export default function Hub() {
  const router = useRouter();
  useEffect(() => { if (!isAuthenticated()) router.replace("/"); }, [router]);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] p-6">
        <p className="text-sm uppercase tracking-[0.3em] text-[color:var(--muted)]">Hub</p>
        <h2 className="mt-2 text-2xl font-semibold text-[color:var(--text)]">Risorse e documentazione</h2>
        <p className="mt-2 text-[color:var(--muted)]">Guide pratiche e risorse per lo staff non tecnico.</p>
      </div>

      <MetricHelp>
        <p>Contenuti semplici: FAQ, glossario dei termini e contatti utili.</p>
      </MetricHelp>
    </div>
  );
}
