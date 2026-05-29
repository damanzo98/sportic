export type AthleteStatus = "clinical" | "attention" | "optimal";

export interface CaricoLavoro {
  date: string;
  rpe: number;
  minutes: number;
  acwr: number;
}

export interface StatoMedico {
  hrv: number;
  asymmetries: string[];
  readiness: number;
  sleep: number;
  stress: number;
}

export interface Atleta {
  id: number;
  name: string;
  age: number;
  photo: string;
  role: string;
  status: AthleteStatus;
  acwr: number;
  hrvDrop: number;
  nextSession: string;
  medical: StatoMedico;
  workload: CaricoLavoro[];
}

export const athletes: Atleta[] = [];

export const workloadSeries = [
  { date: "01 Apr", stress: 76, sleep: 6.8 },
  { date: "05 Apr", stress: 69, sleep: 7.1 },
  { date: "10 Apr", stress: 64, sleep: 7.7 },
  { date: "15 Apr", stress: 72, sleep: 6.5 },
  { date: "20 Apr", stress: 58, sleep: 7.8 },
  { date: "25 Apr", stress: 52, sleep: 8.2 },
  { date: "30 Apr", stress: 48, sleep: 8.5 },
];

export const readinessScore = 85;
export const radarMetrics = [
  { subject: "Velocità", A: 82, fullMark: 100 },
  { subject: "Resistenza", A: 88, fullMark: 100 },
  { subject: "Esplosività", A: 75, fullMark: 100 },
  { subject: "Precisione", A: 79, fullMark: 100 },
  { subject: "Recupero", A: 71, fullMark: 100 },
];
