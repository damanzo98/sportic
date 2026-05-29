"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAthletes } from "@/lib/useAthletes";
import MetricHelp from "@/components/MetricHelp";
import { isAuthenticated } from "@/lib/auth";

export default function Medical() {
  const router = useRouter();
  useEffect(() => {
    if (!isAuthenticated()) router.replace("/");
  }, [router]);

  const { list: athletesList } = useAthletes();
  const flagged = athletesList.filter((athlete) => athlete.medical.readiness < 70 || athlete.medical.stress > 65);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] p-6">
        <p className="text-sm uppercase tracking-[0.3em] text-[color:var(--muted)]">Medical</p>
        <h2 className="mt-2 text-2xl font-semibold text-[color:var(--text)]">Dati medici e segnalazioni</h2>
        <p className="mt-2 text-[color:var(--muted)]">Risultati medici, segnalazioni e priorità cliniche per lo staff.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4 rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-[color:var(--muted)]">Atleti in focus</p>
              <h3 className="mt-2 text-2xl font-semibold text-[color:var(--text)]">Priorità medica</h3>
            </div>
            <span className="rounded-3xl bg-[color:var(--danger)]/10 px-4 py-2 text-sm text-rose-200">{flagged.length} monitorati</span>
          </div>

          {flagged.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[color:var(--border)] bg-[color:var(--surface)] p-6 text-[color:var(--muted)]">
              Tutti gli atleti sembrano stabili. Aggiungi informazioni mediche aggiornate se necessario.
            </div>
          ) : (
            <div className="grid gap-3">
              {flagged.map((athlete) => (
                <Link key={athlete.id} href={`/dashboard/atleta/${athlete.id}`} className="block rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4 transition hover:border-rose-400/30">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-[color:var(--text)]">{athlete.name}</p>
                      <p className="text-sm text-[color:var(--muted)]">Readiness {athlete.medical.readiness}% • Stress {athlete.medical.stress}%</p>
                    </div>
                    <div className="rounded-3xl bg-[color:var(--danger)]/10 px-3 py-2 text-xs uppercase tracking-[0.3em] text-rose-200">Review</div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] p-6">
          <p className="text-sm uppercase tracking-[0.3em] text-[color:var(--muted)]">Linea medica</p>
          <ul className="mt-4 list-disc space-y-3 pl-5 text-[color:var(--muted)]">
            <li>Verifica HRV per atleti con valori sotto 50.</li>
            <li>Riduci intensità se il carico ACWR supera 1.5 in più giorni.</li>
            <li>Richiedi referto medico se il readiness scende due volte consecutivamente.</li>
          </ul>
        </div>
      </div>

      <MetricHelp>
        <p>Questa sezione è pensata per aiutare il team medico a identificare gli atleti che richiedono attenzione immediata.</p>
      </MetricHelp>
    </div>
  );
}
