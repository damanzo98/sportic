"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAthletes } from "@/lib/useAthletes";
import { isAuthenticated } from "@/lib/auth";
import MetricHelp from "@/components/MetricHelp";

interface Props {
  params: { status: string };
}

export default function RosaStatus({ params }: Props) {
  const router = useRouter();
  const status = params.status as "clinical" | "attention" | "optimal";

  useEffect(() => {
    if (!isAuthenticated()) router.replace("/");
  }, [router]);

  const { list: athletesList } = useAthletes();
  const list = athletesList.filter((a) => a.status === status);

  const explanation = {
    clinical: "Atleti con segnali clinici: controllare rischio infortuni e sovraccarico.",
    attention: "Atleti da monitorare: aggiustare carico e recupero.",
    optimal: "Atleti in condizione ottimale: mantenere piano e recovery.",
  } as const;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-[color:var(--muted)]">Rosa • {status}</p>
            <h2 className="mt-2 text-2xl font-semibold text-[color:var(--text)]">{explanation[status]}</h2>
          </div>
          <Link href="/dashboard" className="text-sm text-cyan-300 hover:underline">Torna al cruscotto</Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {list.map((p) => (
          <Link key={p.id} href={`/dashboard/atleta/${p.id}`} className="block rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4 hover:border-cyan-400/30">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 overflow-hidden rounded-3xl bg-[color:var(--surface)]">
                {p.photo ? (
                  <img src={p.photo} alt={p.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-[color:var(--muted)]">No image</div>
                )}
              </div>
              <div>
                <p className="text-base font-semibold text-[color:var(--text)]">{p.name}</p>
                <p className="text-sm text-[color:var(--muted)]">{p.role} • Readiness {p.medical.readiness}%</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <MetricHelp>
        <p>Consigli pratici per questa categoria:</p>
        <ul className="list-disc pl-5 mt-2">
          <li>Rivedere sessioni intense per atleti con alto ACWR.</li>
          <li>Allentare carico se HRV diminuisce o stress aumenta.</li>
        </ul>
      </MetricHelp>
    </div>
  );
}
