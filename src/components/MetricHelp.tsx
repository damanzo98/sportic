"use client";

export default function MetricHelp({ title, children, metric }: { title?: string; children?: React.ReactNode; metric?: string }) {
  const explain = (m?: string) => {
    switch (m) {
      case "ACWR":
        return (
          <div>
            <p className="mb-2">ACWR (Acute:Chronic Workload Ratio) compara carico recente con carico storico.</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>Valori sopra ~1.5 indicano aumento rischio sovraccarico.</li>
              <li>Se ACWR è alto: ridurre volume/intensità, incrementare recovery.</li>
              <li>Uso pratico: confronta con RPE e sonno per decidere.</li>
            </ul>
          </div>
        );
      case "HRV":
        return (
          <div>
            <p className="mb-2">HRV misura variabilità battito: un HRV basso spesso indica affaticamento o stress.</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>Flessioni improvvise meritano attenzione (ridurre carico o verificare recupero).</li>
              <li>Confronta HRV con sonno e stress percepito (RPE).</li>
            </ul>
          </div>
        );
      case "RPE":
        return (
          <div>
            <p className="mb-2">RPE è la percezione soggettiva dello sforzo (1-10).</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>RPE elevato con ACWR alto indica sessioni troppo intense.</li>
              <li>Usalo per adattare singole sessioni se concentrazione o fatica sono alte.</li>
            </ul>
          </div>
        );
      case "readiness":
        return (
          <div>
            <p className="mb-2">Readiness è una misura composita dello stato di forma.</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>Valori bassi: privilegiare recupero e tecniche rigenerative.</li>
              <li>Valori alti: spazio per lavori più intensi o tattici.</li>
            </ul>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="mt-6 rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] p-4 text-sm text-[color:var(--text)]">
      {title && <div className="mb-2 text-sm font-semibold text-[color:var(--text)]">{title}</div>}
      <details className="space-y-2">
        <summary className="cursor-pointer list-none text-[color:var(--text)]">Cosa significa questo dato? <span className="text-[color:var(--muted)]">(clicca per aprire)</span></summary>
        <div className="mt-2 text-[color:var(--muted)]">{metric ? explain(metric) : children}</div>
      </details>
    </div>
  );
}
