"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAthletes } from "@/lib/useAthletes";
import MetricHelp from "@/components/MetricHelp";
import { isAuthenticated } from "@/lib/auth";
import Link from "next/link";

export default function Prevenzione() {
  const router = useRouter();
  useEffect(() => {
    if (!isAuthenticated()) router.replace("/");
  }, [router]);

  const { list: athletesList } = useAthletes();

  return (
    <div className="space-y-6">
      <div className="rounded-[36px] border border-white/10 bg-[#08111E]/80 p-6">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Prevenzione</p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-100">Strategie di prevenzione in campo</h2>
        <p className="mt-2 text-slate-400">Riduci il rischio infortuni con un monitoraggio in tempo reale della rosa.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4 rounded-[36px] border border-white/10 bg-[#08111E]/80 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Lista atleti</p>
              <h3 className="mt-2 text-2xl font-semibold text-slate-100">Controlla ogni profilo</h3>
            </div>
            <span className="rounded-3xl bg-cyan-500/10 px-4 py-2 text-sm text-cyan-200">{athletesList.length} atleti</span>
          </div>

          <div className="grid gap-3">
            {athletesList.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-950/70 p-6 text-slate-400">
                Nessun atleta presente. Aggiungi il primo atleta da Dashboard {'>'} Atleti {'>'} Manage.
              </div>
            ) : (
              athletesList.map((athlete) => (
                <Link key={athlete.id} href={`/dashboard/atleta/${athlete.id}`} className="block rounded-3xl border border-white/10 bg-slate-950/80 p-4 transition hover:border-cyan-400/30">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-slate-100">{athlete.name}</p>
                      <p className="text-sm text-slate-400">{athlete.role} • {athlete.age} anni</p>
                    </div>
                    <div className="rounded-3xl bg-slate-900 px-3 py-2 text-xs uppercase tracking-[0.3em] text-slate-300">{athlete.status}</div>
                  </div>
                  <div className="mt-3 grid gap-2 text-sm text-slate-300 sm:grid-cols-2">
                    <span>HRV {athlete.medical.hrv}</span>
                    <span>Readiness {athlete.medical.readiness}%</span>
                    <span>ACWR {athlete.acwr}</span>
                    <span>Sleep {athlete.medical.sleep}h</span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="rounded-[36px] border border-white/10 bg-[#08111E]/80 p-6">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Prevenzione rapida</p>
          <ul className="mt-4 list-disc space-y-3 pl-5 text-slate-300">
            <li>Monitora HCWR e variazioni HRV dal giorno precedente.</li>
            <li>Segnala automaticamente atleti con readiness sotto 60%.</li>
            <li>Preferisci sessioni tecniche leggere per atleti a rischio.</li>
          </ul>
        </div>
      </div>

      <MetricHelp>
        <p>In questa sezione trovi i profili dei singoli atleti utili per prevenire il sovraccarico.</p>
      </MetricHelp>
    </div>
  );
}
