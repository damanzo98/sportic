"use client";

import { useEffect, useMemo, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAthletes } from "@/lib/useAthletes";
import { isAuthenticated } from "@/lib/auth";
import { calculateTeamReadiness } from "@/lib/metrics";

type KPIProps = {
  label: string;
  value: ReactNode;
  iconBg: string;
  icon: ReactNode;
};

function KPI({ label, value, iconBg, icon }: KPIProps) {
  return (
    <div className="rounded-[2rem] border border-slate-800/70 bg-[color:var(--surface)] p-6 shadow-[var(--shadow)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
      <div className="flex items-center gap-4">
        <div className={`${iconBg} rounded-2xl flex h-12 w-12 items-center justify-center text-white shadow-lg`}>{icon}</div>
        <div>
          <div className="text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-[color:var(--muted)]">{label}</div>
          <div className="mt-3 text-3xl font-semibold text-[color:var(--text)]">{value}</div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const { list: athletesList = [] } = useAthletes() as any;

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/");
    }
  }, [router]);

  const readiness = useMemo(() => calculateTeamReadiness(athletesList || []), [athletesList]);
  const rossi = useMemo(() => (athletesList || []).filter((a: any) => a.status === "clinical"), [athletesList]);
  const gialli = useMemo(() => (athletesList || []).filter((a: any) => a.status === "attention"), [athletesList]);
  const verdi = useMemo(() => (athletesList || []).filter((a: any) => a.status === "optimal"), [athletesList]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.16),transparent_24%),linear-gradient(180deg,#040b1c_0%,#03060f_100%)] text-[color:var(--text)]">
      <div className="grid min-h-screen grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="border-r border-slate-800/70 bg-[color:var(--surface-strong)] px-6 py-8 text-slate-300">
          <div className="mb-10">
            <div className="text-lg font-semibold uppercase tracking-[0.2em] text-[color:var(--accent)]">SPORTRIC</div>
            <p className="mt-3 text-sm leading-6 text-[color:var(--muted)]">Pannello interattivo di performance e rischio atletico.</p>
          </div>

          <nav className="space-y-2">
            <a href="/dashboard" aria-current="page" className="flex items-center gap-3 rounded-3xl border border-slate-800/70 bg-[color:var(--surface)] px-4 py-3 text-sm font-semibold text-[color:var(--text)] shadow-sm shadow-black/10 transition hover:border-cyan-400/40 hover:bg-[color:var(--surface-soft)]">
              Dashboard</a>
            <a href="#roster" className="flex items-center gap-3 rounded-3xl px-4 py-3 text-sm text-[color:var(--muted)] transition hover:bg-[color:var(--surface)] hover:text-[color:var(--text)]">
              Rosa Atleti</a>
            <a href="#prevention" className="flex items-center gap-3 rounded-3xl px-4 py-3 text-sm text-[color:var(--muted)] transition hover:bg-[color:var(--surface)] hover:text-[color:var(--text)]">
              Prevenzione</a>
          </nav>

          <div className="mt-auto rounded-[2rem] border border-slate-800/70 bg-[color:var(--surface)] p-5 text-sm text-[color:var(--muted)]">
            <div className="font-semibold text-[color:var(--text)]">Sessione attiva</div>
            <p className="mt-3 leading-6">La visuale copre tutto lo schermo per garantire un flusso operativo fluido e veloce.</p>
          </div>
        </aside>

        <main className="flex min-h-screen flex-col gap-6 px-6 py-8">
          <section className="rounded-[2rem] border border-slate-800/70 bg-[color:var(--surface)] p-8 shadow-[var(--shadow)]">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs uppercase tracking-[0.28em] text-[color:var(--accent)]">Vista estesa</p>
                <h1 className="mt-3 text-4xl font-semibold text-[color:var(--text)] leading-tight">Dati sportivi in primo piano.</h1>
                <p className="mt-4 text-sm leading-7 text-[color:var(--muted)]">Un pannello più ampio e moderno, progettato per occupare tutta la larghezza disponibile e rendere leggibili i dettagli di squadra in un solo colpo d’occhio.</p>
              </div>
              <div className="grid gap-3 sm:grid-flow-col sm:auto-cols-max sm:items-center">
                <div className="rounded-3xl bg-[color:var(--surface-strong)] px-5 py-3 text-sm text-[color:var(--text)]">
                  Prontezza: <span className="font-semibold text-[color:var(--accent)]">{readiness}%</span>
                </div>
                <div className="rounded-3xl bg-[color:var(--surface-strong)] px-5 py-3 text-sm text-[color:var(--text)]">
                  Atleti: <span className="font-semibold text-[color:var(--accent)]">{athletesList.length}</span>
                </div>
              </div>
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-4">
            <KPI label="TOTALE ATLETI" value={(athletesList || []).length} iconBg="bg-[color:var(--accent)]" icon={<span className="text-lg">👥</span>} />
            <KPI label="RISCHIO CLINICO" value={rossi.length} iconBg="bg-red-500" icon={<span className="text-lg">⚠️</span>} />
            <KPI label="DA MONITORARE" value={gialli.length} iconBg="bg-amber-500" icon={<span className="text-lg">🔎</span>} />
            <KPI label="STATO OTTIMALE" value={verdi.length} iconBg="bg-emerald-500" icon={<span className="text-lg">✅</span>} />
          </section>

          <section className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
            <article className="rounded-[2rem] border border-slate-800/70 bg-[color:var(--surface)] p-6 shadow-[var(--shadow)]">
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-2xl font-semibold text-[color:var(--text)]">Performance a colpo d’occhio</h2>
                  <p className="mt-2 text-sm leading-6 text-[color:var(--muted)]">Trend settimanale del carico, rischio e recupero.</p>
                </div>
                <span className="rounded-full bg-slate-900/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--accent)]">Live</span>
              </div>
              <div className="overflow-hidden rounded-[2rem] bg-slate-950/70 p-4 shadow-inner">
                <svg className="h-64 w-full" viewBox="0 0 560 240" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <linearGradient id="trend" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0" stopColor="#38bdf8" stopOpacity="0.18" />
                      <stop offset="1" stopColor="#38bdf8" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d="M20 180 L95 140 L170 120 L245 135 L320 105 L395 92 L470 75 L525 82 L540 60" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" fill="none" />
                  <path d="M20 180 L95 140 L170 120 L245 135 L320 105 L395 92 L470 75 L525 82 L540 60 L540 220 L20 220 Z" fill="url(#trend)" />
                </svg>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <div className="rounded-[1.75rem] bg-[color:var(--surface-strong)] p-4">
                  <p className="text-[0.65rem] uppercase tracking-[0.24em] text-[color:var(--muted)]">Rischio</p>
                  <p className="mt-3 text-2xl font-semibold text-red-400">{rossi.length}</p>
                </div>
                <div className="rounded-[1.75rem] bg-[color:var(--surface-strong)] p-4">
                  <p className="text-[0.65rem] uppercase tracking-[0.24em] text-[color:var(--muted)]">Attenzione</p>
                  <p className="mt-3 text-2xl font-semibold text-amber-300">{gialli.length}</p>
                </div>
                <div className="rounded-[1.75rem] bg-[color:var(--surface-strong)] p-4">
                  <p className="text-[0.65rem] uppercase tracking-[0.24em] text-[color:var(--muted)]">Ottimale</p>
                  <p className="mt-3 text-2xl font-semibold text-emerald-300">{verdi.length}</p>
                </div>
              </div>
            </article>

            <aside className="rounded-[2rem] border border-slate-800/70 bg-[color:var(--surface)] p-6 shadow-[var(--shadow)]">
              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-[color:var(--text)]">Attività recenti</h3>
                  <p className="mt-2 text-sm leading-6 text-[color:var(--muted)]">I profili più aggiornati con stato e focus immediato.</p>
                </div>
                <button className="rounded-3xl bg-[color:var(--surface-strong)] px-4 py-2 text-sm font-semibold text-[color:var(--accent)] transition hover:bg-slate-800/90">Filtra</button>
              </div>

              <ul className="space-y-3">
                {(athletesList || []).slice(0, 6).map((a: any) => (
                  <li key={a.id} className="flex items-center justify-between gap-3 rounded-[1.75rem] border border-slate-800/70 bg-[color:var(--surface-strong)] p-3 transition hover:-translate-y-0.5 hover:border-cyan-400/30">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-200 font-semibold">
                        {String(a.name || "?").charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[color:var(--text)]">{a.name}</p>
                        <p className="text-xs text-[color:var(--muted)]">ACWR {a.acwr ?? "—"}</p>
                      </div>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${a.status === "clinical" ? "bg-red-100 text-red-700" : a.status === "attention" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>
                      {a.status === "clinical" ? "Rischio" : a.status === "attention" ? "Attenzione" : "Ottimale"}
                    </span>
                  </li>
                ))}

                {(athletesList || []).length === 0 && (
                  <li className="rounded-[1.75rem] border border-dashed border-slate-700 p-5 text-sm text-[color:var(--muted)]">Nessun atleta disponibile. Aggiungi i profili alla rosa per visualizzare le analisi.</li>
                )}
              </ul>
            </aside>
          </section>

          <section id="prevention" className="rounded-[2rem] border border-slate-800/70 bg-[color:var(--surface)] p-8 shadow-[var(--shadow)]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-[color:var(--text)]">Focus prevenzione</h2>
                <p className="mt-2 text-sm leading-6 text-[color:var(--muted)]">Individua subito i profili critici e ottimizza il piano di recupero.</p>
              </div>
              <button className="rounded-[2rem] bg-[color:var(--accent)] px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-[color:var(--accent-soft)]">Apri dettagli squadra</button>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
