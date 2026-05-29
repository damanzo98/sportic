"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAthletes } from "@/lib/useAthletes";
import MetricHelp from "@/components/MetricHelp";
import { isAuthenticated } from "@/lib/auth";
import { calculateTeamAverages, calculateTeamReadiness, calculateWorkloadTrend } from "@/lib/metrics";

export default function Performance() {
  const router = useRouter();
  useEffect(() => {
    if (!isAuthenticated()) router.replace("/");
  }, [router]);

  const { list: athletesList } = useAthletes();
  const teamAverages = calculateTeamAverages(athletesList);
  const teamReadiness = calculateTeamReadiness(athletesList);
  const highWorkload = athletesList.filter((athlete) => athlete.acwr > 1.4 || athlete.hrvDrop > 8 || athlete.medical.readiness < 50);
  const trendSeries = calculateWorkloadTrend(athletesList);

  return (
    <div className="space-y-6">
      <div className="rounded-[36px] border border-white/10 bg-[#08111E]/80 p-6">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Performance</p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-100">Analisi e grafici avanzati</h2>
        <p className="mt-2 text-slate-400">Tieni sotto controllo carichi, readiness e recupero per ogni atleta.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4 rounded-[36px] border border-white/10 bg-[#08111E]/80 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Atleti con carico alto</p>
              <h3 className="mt-2 text-2xl font-semibold text-slate-100">Trend di performance</h3>
            </div>
            <span className="rounded-3xl bg-slate-700 px-4 py-2 text-sm text-slate-300">{highWorkload.length} atleti</span>
          </div>

          {highWorkload.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-950/70 p-6 text-slate-400">
              Nessun atleta con carichi critici. Continua a monitorare e mantieni i valori entro soglia.
            </div>
          ) : (
            <div className="grid gap-3">
              {highWorkload.map((athlete) => (
                <Link key={athlete.id} href={`/dashboard/atleta/${athlete.id}`} className="block rounded-3xl border border-white/10 bg-slate-950/80 p-4 transition hover:border-cyan-400/30">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-slate-100">{athlete.name}</p>
                      <p className="text-sm text-slate-400">ACWR {athlete.acwr.toFixed(2)} • HRV Drop {athlete.hrvDrop}%</p>
                    </div>
                    <div className="rounded-3xl bg-emerald-500/10 px-3 py-2 text-xs uppercase tracking-[0.3em] text-emerald-200">Performance</div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-[36px] border border-white/10 bg-[#08111E]/80 p-6">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Team Readiness</p>
            <h3 className="mt-2 text-3xl font-semibold text-slate-100">{teamReadiness}%</h3>
            <p className="mt-2 text-sm text-slate-400">Calcolato sul readiness medio del gruppo, corretto per peso del carico e livello di stress.</p>
          </div>
          <div className="mt-4 grid gap-3 text-sm text-slate-300">
            <div className="rounded-3xl bg-slate-950/70 p-4">
              <div className="flex items-center justify-between">
                <span>Readiness media</span>
                <span className="font-semibold text-slate-100">{teamAverages.averageReadiness.toFixed(0)}%</span>
              </div>
            </div>
            <div className="rounded-3xl bg-slate-950/70 p-4">
              <div className="flex items-center justify-between">
                <span>ACWR medio</span>
                <span className="font-semibold text-slate-100">{teamAverages.averageAcwr.toFixed(2)}</span>
              </div>
            </div>
            <div className="rounded-3xl bg-slate-950/70 p-4">
              <div className="flex items-center justify-between">
                <span>Sonno medio</span>
                <span className="font-semibold text-slate-100">{teamAverages.averageSleep.toFixed(1)}h</span>
              </div>
            </div>
            <div className="rounded-3xl bg-slate-950/70 p-4">
              <div className="flex items-center justify-between">
                <span>Stress medio</span>
                <span className="font-semibold text-slate-100">{teamAverages.averageStress.toFixed(0)}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <MetricHelp>
        <p>Questa sezione mostra gli atleti con i segnali migliori per performance e quelli da seguire con attenzione.</p>
      </MetricHelp>
    </div>
  );
}
