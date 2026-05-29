"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAthletes } from "@/lib/useAthletes";
import { isAuthenticated } from "@/lib/auth";
import AthleteEditor from "@/components/AthleteEditor";
import MetricHelp from "@/components/MetricHelp";

export default function RosaIndex() {
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated()) router.replace("/");
  }, [router]);

  const { list: athletesList } = useAthletes();
  const grouped = {
    clinical: athletesList.filter((a) => a.status === "clinical"),
    attention: athletesList.filter((a) => a.status === "attention"),
    optimal: athletesList.filter((a) => a.status === "optimal"),
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-[color:var(--muted)]">Rosa</p>
            <h2 className="mt-2 text-2xl font-semibold text-[color:var(--text)]">Gestione Atleti</h2>
            <p className="mt-2 text-[color:var(--muted)]">Qui puoi aprire la pagina dedicata a ciascuna categoria e leggere suggerimenti pratici per lo staff.</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {(["clinical", "attention", "optimal"] as const).map((s) => (
          <Link key={s} href={`/dashboard/rosa/${s}`} className="block rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-6 hover:border-cyan-400/30">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-[color:var(--text)]">{s.toUpperCase()}</h3>
                <p className="mt-2 text-sm text-[color:var(--muted)]">{grouped[s].length} atleti in questa categoria</p>
              </div>
              <div className="text-sm text-cyan-300 font-semibold">Apri pagina</div>
            </div>
          </Link>
        ))}
      </div>

      <section className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-[color:var(--muted)]">Inserimento manuale</p>
            <h3 className="mt-2 text-2xl font-semibold text-[color:var(--text)]">Aggiungi atleti con tutte le statistiche</h3>
          </div>
          <Link href="/dashboard/atleti/manage" className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-sm font-semibold text-cyan-100 hover:bg-cyan-500/20">
            Vai a Gestione atleti
          </Link>
        </div>
        <p className="text-sm text-[color:var(--muted)]">Aggiungi valori reali di ACWR, HRV, readiness, stress, sonno e molto altro, così da ottenere analisi attendibili e personalizzate.</p>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4">
          <div className="text-2xl">⚡</div>
          <h4 className="mt-3 text-sm font-semibold text-[color:var(--text)]">ACWR</h4>
          <p className="mt-2 text-sm text-[color:var(--muted)]">Acute/Chronic Workload Ratio: misura il carico recente rispetto al carico storico. Valori tra 0.8 e 1.3 indicano equilibrio.</p>
        </div>
        <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4">
          <div className="text-2xl">❤️</div>
          <h4 className="mt-3 text-sm font-semibold text-[color:var(--text)]">HRV</h4>
          <p className="mt-2 text-sm text-[color:var(--muted)]">Variabilità della frequenza cardiaca: un valore più alto di solito significa migliore recupero e minor stress.</p>
        </div>
        <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4">
          <div className="text-2xl">🧠</div>
          <h4 className="mt-3 text-sm font-semibold text-[color:var(--text)]">Readiness</h4>
          <p className="mt-2 text-sm text-[color:var(--muted)]">Indice di prontezza 0-100: sintetizza stato di forma, recupero e capacità di affrontare allenamenti intensi.</p>
        </div>
      </section>

      <AthleteEditor />

      <MetricHelp title="Suggerimenti rapidi">
        <ul className="list-disc pl-5">
          <li>Le categorie raggruppano atleti per priorità clinica.</li>
          <li>Clicca su una categoria per vedere i singoli profili e le raccomandazioni.</li>
          <li>I valori come ACWR e HRV hanno suggerimenti pratici nella pagina dell'atleta.</li>
        </ul>
      </MetricHelp>
    </div>
  );
}
