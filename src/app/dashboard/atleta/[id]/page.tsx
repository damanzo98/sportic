"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { useAthletes } from "@/lib/useAthletes";
import Badge from "@/components/Badge";
import MetricHelp from "@/components/MetricHelp";
import { isAuthenticated } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface Props {
  params: {
    id: string;
  };
}

export default function AthleteProfile({ params }: Props) {
  const router = useRouter();
  const { list: athletesList } = useAthletes();
  const athlete = useMemo(
    () => athletesList.find((item) => item.id === Number(params.id)),
    [params.id, athletesList]
  );

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/");
    }
  }, [router]);

  if (!athlete) {
    return (
      <div className="min-h-screen bg-[color:var(--bg)] text-[color:var(--text)]">
        <div className="mx-auto flex min-h-screen max-w-4xl items-center justify-center px-4 py-12">
          <div className="rounded-3xl border border-[color:var(--border)] bg-slate-950/90 p-10 text-center">
            <h1 className="text-3xl font-semibold text-[color:var(--text)]">Atleta non trovato</h1>
            <p className="mt-4 text-[color:var(--muted)]">Controlla il profilo o torna alla dashboard.</p>
            <Link href="/dashboard" className="mt-8 inline-flex rounded-full bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400">
              Torna alla Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const radarData = [
    { subject: "Velocità", A: Math.max(55, 100 - athlete.hrvDrop * 2.5), fullMark: 100 },
    { subject: "Resistenza", A: Math.min(100, athlete.medical.readiness + 20), fullMark: 100 },
    { subject: "Esplosività", A: Math.max(55, 90 - athlete.acwr * 8), fullMark: 100 },
    { subject: "Precisione", A: Math.min(100, 70 + athlete.medical.hrv / 2), fullMark: 100 },
    { subject: "Recupero", A: Math.min(100, athlete.medical.sleep * 10), fullMark: 100 },
  ];

  const trendSeries = athlete.workload.map((item, index) => ({
    date: item.date,
    ACWR: item.acwr,
    RPE: item.rpe,
    minutes: item.minutes,
  }));

  return (
    <div className="min-h-screen bg-[color:var(--bg)] text-[color:var(--text)]">
      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-6 px-4 py-6 lg:px-8">
        <div className="flex-1 space-y-6">
          <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] p-6 shadow-soft ">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-[color:var(--muted)]">Profilo Atleta</p>
                <h1 className="mt-2 text-4xl font-semibold text-[color:var(--text)]">{athlete.name}</h1>
                <p className="mt-2 text-[color:var(--muted)]">{athlete.role} • {athlete.age} anni • Stato <span className="font-semibold text-[color:var(--text)]">{athlete.status}</span></p>
              </div>
              <Link href="/dashboard" className="rounded-3xl border border-cyan-500/20 bg-[color:var(--accent)]/10 px-5 py-3 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-400/20">
                Torna alla Dashboard
              </Link>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-[0.9fr_0.7fr]">
            <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] p-6 shadow-soft ">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-20 w-20 overflow-hidden rounded-3xl bg-[color:var(--surface)]">
                    {athlete.photo ? (
                      <img src={athlete.photo} alt={athlete.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-sm text-[color:var(--muted)]">No photo</div>
                    )}
                  </div>
                  <div>
                    <p className="text-2xl font-semibold text-[color:var(--text)]">{athlete.nextSession}</p>
                    <p className="text-sm text-[color:var(--muted)]">Prossima sessione consigliata</p>
                  </div>
                </div>
                <div className="grid gap-2 text-right">
                  <span className="rounded-3xl bg-[color:var(--surface)] px-4 py-2 text-sm text-[color:var(--muted)]">Readiness: <Badge color={athlete.medical.readiness > 75 ? 'green' : athlete.medical.readiness > 45 ? 'cyan' : 'red'}>{athlete.medical.readiness}%</Badge></span>
                  <span className="rounded-3xl bg-[color:var(--surface)] px-4 py-2 text-sm text-[color:var(--muted)]">ACWR: {athlete.acwr.toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4 text-sm text-[color:var(--muted)]">
                  <p className="text-xs uppercase tracking-[0.3em] text-[color:var(--muted)]">HRV</p>
                  <p className="mt-3 text-2xl font-semibold text-[color:var(--text)]">{athlete.medical.hrv}</p>
                </div>
                <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4 text-sm text-[color:var(--muted)]">
                  <p className="text-xs uppercase tracking-[0.3em] text-[color:var(--muted)]">Sonno</p>
                  <p className="mt-3 text-2xl font-semibold text-[color:var(--text)]">{athlete.medical.sleep}h</p>
                </div>
                <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4 text-sm text-[color:var(--muted)]">
                  <p className="text-xs uppercase tracking-[0.3em] text-[color:var(--muted)]">Stress</p>
                  <p className="mt-3 text-2xl font-semibold text-[color:var(--text)]">{athlete.medical.stress}%</p>
                </div>
              </div>

              <div className="mt-6 rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-5">
                <div className="flex flex-wrap gap-3 text-sm text-[color:var(--muted)]">
                  <span className="rounded-full bg-[color:var(--accent)]/10 px-3 py-2">Status: {athlete.status}</span>
                  <span className="rounded-full bg-[color:var(--surface)] px-3 py-2">HRV Drop: {athlete.hrvDrop}%</span>
                  <span className="rounded-full bg-[color:var(--surface)] px-3 py-2">Workload items: {athlete.workload.length}</span>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] p-6 shadow-soft ">
              <p className="text-sm uppercase tracking-[0.3em] text-[color:var(--muted)]">Asimmetrie diagnostiche</p>
              <ul className="mt-4 space-y-3 text-sm text-[color:var(--muted)]">
                {athlete.medical.asymmetries.map((item) => (
                  <li key={item} className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-3">
                    {item}
                  </li>
                ))}
              </ul>
              <MetricHelp metric="HRV" />
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] p-6 shadow-soft ">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-[color:var(--muted)]">Radar Profile</p>
                  <h2 className="mt-2 text-2xl font-semibold text-[color:var(--text)]">Velocità, Resistenza, Esplosività</h2>
                </div>
              </div>
              <div className="h-[320px] min-h-[320px] rounded-[28px] border border-[color:var(--border)] bg-[color:var(--surface)] p-4">
                <RadarChart width={320} height={320} data={radarData} margin={{ top: 10, right: 0, bottom: 10, left: 0 }}>
                  <PolarGrid stroke="#22d3ee" strokeOpacity={0.18} />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: "#cbd5e1", fontSize: 12 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
                  <Radar name="Valore" dataKey="A" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.25} />
                </RadarChart>
              </div>
            </div>

            <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] p-6 shadow-soft ">
              <p className="text-sm uppercase tracking-[0.3em] text-[color:var(--muted)]">Stress & Sonno ultimo mese</p>
              <div className="mt-6 h-[320px] min-h-[320px] rounded-[28px] border border-[color:var(--border)] bg-[color:var(--surface)] p-4">
                <LineChart width={380} height={320} data={trendSeries} margin={{ top: 10, right: 12, bottom: 0, left: -8 }}>
                  <CartesianGrid stroke="#ffffff10" vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: "#0f172a", borderColor: "#334155", color: "#f8fafc" }} labelStyle={{ color: "#cbd5e1" }} />
                  <Line type="monotone" dataKey="ACWR" stroke="#38bdf8" strokeWidth={3} dot={{ r: 3, fill: "#38bdf8" }} />
                  <Line type="monotone" dataKey="RPE" stroke="#facc15" strokeWidth={3} dot={{ r: 3, fill: "#facc15" }} />
                </LineChart>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
