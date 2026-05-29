import type { Atleta } from "./data";

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function average(values: number[]) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

export function calculateTeamAverages(athletes: Atleta[]) {
  const readiness = average(athletes.map((athlete) => athlete.medical.readiness));
  const sleep = average(athletes.map((athlete) => athlete.medical.sleep));
  const stress = average(athletes.map((athlete) => athlete.medical.stress));
  const hrv = average(athletes.map((athlete) => athlete.medical.hrv));
  const acwr = average(athletes.map((athlete) => athlete.acwr));
  const hrvDrop = average(athletes.map((athlete) => athlete.hrvDrop));
  const sessions = athletes.reduce((sum, athlete) => sum + athlete.workload.length, 0);

  return {
    averageReadiness: readiness,
    averageSleep: sleep,
    averageStress: stress,
    averageHrv: hrv,
    averageAcwr: acwr,
    averageHrvDrop: hrvDrop,
    sessions,
  };
}

export function calculateTeamReadiness(athletes: Atleta[]) {
  if (!athletes.length) return 0;
  const { averageReadiness, averageAcwr, averageStress } = calculateTeamAverages(athletes);
  const acwrPenalty = Math.max(0, averageAcwr - 1) * 16;
  const stressPenalty = Math.max(0, averageStress - 40) * 0.4;
  return clamp(Math.round(averageReadiness - acwrPenalty - stressPenalty), 0, 100);
}

export function calculateTeamRadar(athletes: Atleta[]) {
  if (!athletes.length) {
    return [
      { subject: "Velocità", A: 20, fullMark: 100 },
      { subject: "Resistenza", A: 20, fullMark: 100 },
      { subject: "Esplosività", A: 20, fullMark: 100 },
      { subject: "Precisione", A: 20, fullMark: 100 },
      { subject: "Recupero", A: 20, fullMark: 100 },
    ];
  }

  const { averageReadiness, averageSleep, averageStress, averageHrv, averageAcwr, averageHrvDrop } = calculateTeamAverages(athletes);

  return [
    {
      subject: "Velocità",
      A: clamp(Math.round(55 + (averageReadiness - 55) * 0.9 - (averageAcwr - 1) * 10 - averageHrvDrop * 0.6), 20, 100),
      fullMark: 100,
    },
    {
      subject: "Resistenza",
      A: clamp(Math.round(averageSleep * 10 + (100 - averageStress) * 0.16), 20, 100),
      fullMark: 100,
    },
    {
      subject: "Esplosività",
      A: clamp(Math.round(80 - (averageAcwr - 1) * 14 - averageHrvDrop * 1.3), 20, 100),
      fullMark: 100,
    },
    {
      subject: "Precisione",
      A: clamp(Math.round(averageHrv * 0.9 + averageReadiness * 0.15), 20, 100),
      fullMark: 100,
    },
    {
      subject: "Recupero",
      A: clamp(Math.round(averageSleep * 12 + (100 - averageStress) * 0.12), 20, 100),
      fullMark: 100,
    },
  ];
}

export function calculateAlertCount(athletes: Atleta[]) {
  return athletes.filter((athlete) => athlete.status === "clinical" || athlete.medical.readiness < 50 || athlete.acwr > 1.4).length;
}

export function calculateWorkloadTrend(athletes: Atleta[]) {
  const entries = athletes.flatMap((athlete) => athlete.workload.map((workload) => ({ ...workload })));
  const byDate = entries.reduce<Record<string, { date: string; acwr: number[]; rpe: number[]; minutes: number[] }>>((acc, item) => {
    const key = item.date || "unknown";
    if (!acc[key]) acc[key] = { date: key, acwr: [], rpe: [], minutes: [] };
    acc[key].acwr.push(item.acwr);
    acc[key].rpe.push(item.rpe);
    acc[key].minutes.push(item.minutes);
    return acc;
  }, {});

  return Object.values(byDate)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((item) => ({
      date: item.date,
      acwr: clamp(Math.round(average(item.acwr) * 100) / 100, 0, 3),
      rpe: clamp(Math.round(average(item.rpe) * 10) / 10, 0, 10),
      minutes: clamp(Math.round(average(item.minutes) * 10) / 10, 0, 300),
    }));
}

export function getHighWorkloadAthletes(athletes: Atleta[]) {
  return athletes.filter((athlete) => athlete.acwr > 1.4 || athlete.hrvDrop > 8 || athlete.medical.readiness < 50);
}
