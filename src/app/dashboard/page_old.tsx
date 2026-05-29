"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAthletes } from "@/lib/useAthletes";
import { isAuthenticated } from "@/lib/auth";
import { calculateTeamAverages, calculateTeamReadiness, calculateAlertCount } from "@/lib/metrics";

export default function DashboardPage() {
  const router = useRouter();
  const { list: athletesList } = useAthletes();
  const [selectedAthlete, setSelectedAthlete] = useState<any>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [filter, setFilter] = useState<"all" | "clinical" | "attention" | "optimal">("all");
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<"name" | "readiness" | "acwr">("name");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [ageMin, setAgeMin] = useState<number | null>(null);
  const [ageMax, setAgeMax] = useState<number | null>(null);
  const [prefsSaved, setPrefsSaved] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/");
    }
  }, [router]);

  const readiness = calculateTeamReadiness(athletesList);
  const teamAverages = calculateTeamAverages(athletesList);
  const alertCount = calculateAlertCount(athletesList);

  const rossi = useMemo(() => athletesList.filter((athlete) => athlete.status === "clinical"), [athletesList]);
  const gialli = useMemo(() => athletesList.filter((athlete) => athlete.status === "attention"), [athletesList]);
  const verdi = useMemo(() => athletesList.filter((athlete) => athlete.status === "optimal"), [athletesList]);

  const filteredPlayers = useMemo(() => {
    return athletesList
      .filter((athlete) => filter === "all" ? true : athlete.status === filter)
      .filter((athlete) => athlete.name.toLowerCase().includes(search.toLowerCase()))
      .filter((athlete) => (roleFilter === "all" ? true : athlete.role === roleFilter))
      .filter((athlete) => (ageMin === null || athlete.age >= ageMin) && (ageMax === null || athlete.age <= ageMax))
      .sort((a, b) => {
        if (sortKey === "name") return a.name.localeCompare(b.name);
        if (sortKey === "readiness") return (b.medical.readiness || 0) - (a.medical.readiness || 0);
        return (b.acwr || 0) - (a.acwr || 0);
      })
      .slice(0, 9);
  }, [athletesList, filter, search, sortKey, roleFilter, ageMin, ageMax]);

  const openPlayer = (athlete: any) => {
    setSelectedAthlete(athlete);
    setDrawerOpen(true);
  };

  const closeDrawer = () => setDrawerOpen(false);

  return (
    <div className="dashboard-page">
      <nav className="sidebar">
        <div className="logo">SPORT<span>RIC</span></div>

        <div className="nav-section">
          <div className="nav-label">Menu</div>
          <a href="/dashboard" className="nav-item active">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
            Dashboard
          </a>
          <a href="#module-rosa" className="nav-item">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
            Rosa Atleti
          </a>
          <a href="#module-prevenzione" className="nav-item">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
            Prevenzione
          </a>
        </div>

        <div className="nav-section">
          <div className="nav-label">Moduli</div>
          <a href="#module-medico" className="nav-item">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
            Area Medica
          </a>
          <a href="#module-video" className="nav-item">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
            Video & Performance
          </a>
          <a href="#module-affiliazioni" className="nav-item">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>
            Upgrade
          </a>
        </div>

        <div className="nav-spacer"></div>

        <a href="/logout" className="nav-item logout">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
          Disconnetti
        </a>
      </nav>

      <main className="main">
        <header className="header">
          <div>
            <h1 className="header-title">Buongiorno, Mister</h1>
            <p className="header-subtitle">Ecco la panoramica della tua squadra</p>
          </div>
          <div className="readiness-badge">Team Readiness: {readiness}%</div>
        </header>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Totale Atleti</div>
            <div className="stat-value">{athletesList.length}</div>
          </div>
          <div className="stat-card danger">
            <div className="stat-label">Rischio Clinico</div>
            <div className="stat-value">{rossi.length}</div>
          </div>
          <div className="stat-card warning">
            <div className="stat-label">Da Monitorare</div>
            <div className="stat-value">{gialli.length}</div>
          </div>
          <div className="stat-card success">
            <div className="stat-label">Stato Ottimale</div>
            <div className="stat-value">{verdi.length}</div>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Stato Atleti</h2>
              <span className="card-badge">Live</span>
            </div>
            <div className="card-body">
              {athletesList.length === 0 ? (
                <div className="empty-state">
                  <p>Nessun atleta disponibile. Aggiungi un profilo per iniziare.</p>
                  <button className="btn btn-primary" onClick={() => router.push('/dashboard/atleti/manage')}>Aggiungi Atleta</button>
                </div>
              ) : null}

              {rossi.length > 0 && (
                <div className="status-section">
                  <div className="status-label danger">
                    <span className="status-dot danger" />
                    Rischio Clinico
                  </div>
                  {rossi.map((a) => (
                    <div key={a.id} className="player-row danger" onClick={() => openPlayer(a)}>
                      <div className="player-info">
                        <span className="player-name">{a.name}</span>
                        <span className="player-metrics">{a.role} · ACWR: {a.acwr} · HRV: -{a.hrvDrop ?? a.medical.hrv ?? 0}%</span>
                      </div>
                      <span className="player-status danger">Riposo</span>
                    </div>
                  ))}
                </div>
              )}

              {gialli.length > 0 && (
                <div className="status-section">
                  <div className="status-label warning">
                    <span className="status-dot warning" />
                    Attenzione
                  </div>
                  {gialli.map((a) => (
                    <div key={a.id} className="player-row warning" onClick={() => openPlayer(a)}>
                      <div className="player-info">
                        <span className="player-name">{a.name}</span>
                        <span className="player-metrics">{a.role} · ACWR: {a.acwr} · HRV: -{a.hrvDrop ?? a.medical.hrv ?? 0}%</span>
                      </div>
                      <span className="player-status warning">Monitorare</span>
                    </div>
                  ))}
                </div>
              )}

              {verdi.length > 0 && (
                <div className="status-section">
                  <div className="status-label success">
                    <span className="status-dot success" />
                    Stato Ottimale
                  </div>
                  {verdi.map((a) => (
                    <div key={a.id} className="player-row success" onClick={() => openPlayer(a)}>
                      <div className="player-info">
                        <span className="player-name">{a.name}</span>
                        <span className="player-metrics">{a.role} · ACWR: {a.acwr} · HRV: -{a.hrvDrop ?? a.medical.hrv ?? 0}%</span>
                      </div>
                      <span className="player-status success">OK</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Analisi Rapida</h2>
            </div>
            <div className="card-body">
              <div className="chart-container">
                <div className="chart-label">Trend Carico - Ultimi 7 giorni</div>
                <svg viewBox="0 0 300 120" style={{ width: "100%", height: "auto" }}>
                  <defs>
                    <linearGradient id="chartGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d="M20,90 L60,75 L100,68 L140,72 L180,58 L220,45 L260,38 L260,110 L20,110 Z" fill="url(#chartGrad)" />
                  <polyline fill="none" stroke="#0ea5e9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" points="20,90 60,75 100,68 140,72 180,58 220,45 260,38" />
                  <circle cx="20" cy="90" r="4" fill="#0ea5e9" />
                  <circle cx="60" cy="75" r="4" fill="#0ea5e9" />
                  <circle cx="100" cy="68" r="4" fill="#0ea5e9" />
                  <circle cx="140" cy="72" r="4" fill="#0ea5e9" />
                  <circle cx="180" cy="58" r="4" fill="#0ea5e9" />
                  <circle cx="220" cy="45" r="4" fill="#0ea5e9" />
                  <circle cx="260" cy="38" r="4" fill="#fff" stroke="#0ea5e9" strokeWidth="2" />
                </svg>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, textAlign: "center" }}>
                <div style={{ padding: 12, background: "var(--danger-light)", borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: "var(--danger)", marginBottom: 4 }}>Rischio</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: "var(--danger)" }}>{rossi.length}</div>
                </div>
                <div style={{ padding: 12, background: "var(--warning-light)", borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: "var(--warning)", marginBottom: 4 }}>Attenzione</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: "var(--warning)" }}>{gialli.length}</div>
                </div>
                <div style={{ padding: 12, background: "var(--success-light)", borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: "var(--success)", marginBottom: 4 }}>Ottimale</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: "var(--success)" }}>{verdi.length}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <section id="module-rosa" className="card" style={{ marginBottom: 24 }}>
          <div className="card-header">
            <div>
              <h2 className="card-title">Rosa Atleti</h2>
              <p className="text-sm text-[color:var(--text-secondary)]">Clicca su un profilo per visualizzare i dettagli</p>
            </div>
            <span className="card-badge">{athletesList.length} atleti</span>
          </div>
          <div className="card-body">
            <div className="athletes-grid">
              {athletesList.length > 0 ? (
                athletesList.map((a) => (
                  <div key={a.id} className="athlete-card" onClick={() => openPlayer(a)}>
                    <div className="athlete-header">
                      <div>
                        <div className="athlete-name">{a.name}</div>
                        <div className="athlete-role">{a.role}</div>
                      </div>
                      <svg width="16" height="16" fill="none" stroke="var(--text-muted)" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/></svg>
                    </div>
                    <div className="athlete-metrics">
                      <div className="metric">ACWR <strong>{a.acwr}</strong></div>
                      <div className="metric">HRV <strong>{a.hrvDrop ?? a.medical.hrv ?? 0}%</strong></div>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ gridColumn: "1 / -1" }} className="empty-state">
                  <p>Nessun atleta registrato.</p>
                </div>
              )}
            </div>
          </div>
        </section>

        <div className="module-grid">
          <div className="module-card" id="module-prevenzione">
            <div className="module-icon">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
            </div>
            <h3 className="module-title">Prevenzione & ACWR</h3>
            <p className="module-desc">Calcolo ACWR per monitorare il rapporto tra carico acuto e cronico. Alert visivi immediati per prevenire infortuni.</p>
            <span className="module-tag">Disponibile</span>
          </div>

          <div className="module-card" id="module-medico">
            <div className="module-icon">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
            </div>
            <h3 className="module-title">Area Medica HRV</h3>
            <p className="module-desc">Analisi del sistema nervoso con dati Polar H10. Monitora il bilanciamento simpatico/parasimpatico.</p>
            <span className="module-tag">Medical Plan</span>
          </div>

          <div className="module-card" id="module-video">
            <div className="module-icon">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
            </div>
            <h3 className="module-title">Video & Performance AI</h3>
            <p className="module-desc">Importa tracker GPS e video partita per analisi Metabolic Power e Step Balance con intelligenza artificiale.</p>
            <span className="module-tag">Elite</span>
          </div>

          <div className="module-card" id="module-affiliazioni">
            <div className="module-icon">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>
            </div>
            <h3 className="module-title">Affiliazioni & Upgrade</h3>
            <p className="module-desc">Accedi a offerte esclusive Polar, STATSports, Veo. Equipaggia la tua squadra con sconti dedicati.</p>
            <button className="btn btn-primary">Scopri le Offerte</button>
          </div>
        </div>
      </main>

      <div className={`drawer-overlay ${drawerOpen ? "active" : ""}`} onClick={closeDrawer}></div>
      <aside className={`drawer ${drawerOpen ? "active" : ""}`}>
        <div className="drawer-header">
          <div>
            <h2 className="drawer-title">{selectedAthlete?.name ?? "Seleziona un atleta"}</h2>
            <p className="drawer-subtitle">{selectedAthlete?.role ?? "-"}</p>
          </div>
          <button className="drawer-close" onClick={closeDrawer}>
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
        <div className="drawer-body">
          <div className="drawer-section">
            <div className="drawer-section-title">Metriche Principali</div>
            <div className="drawer-stats">
              <div className="drawer-stat">
                <div className="drawer-stat-label">ACWR</div>
                <div className="drawer-stat-value accent">{selectedAthlete?.acwr ?? "-"}</div>
              </div>
              <div className="drawer-stat">
                <div className="drawer-stat-label">HRV Drop</div>
                <div className="drawer-stat-value warning">{selectedAthlete ? selectedAthlete.hrvDrop ?? selectedAthlete.medical?.hrv ?? "-" : "-"}%</div>
              </div>
              <div className="drawer-stat">
                <div className="drawer-stat-label">Stato</div>
                <div className="drawer-stat-value">{selectedAthlete ? (selectedAthlete.status === "clinical" ? "Riposo" : selectedAthlete.status === "attention" ? "Monitorare" : "OK") : "-"}</div>
              </div>
            </div>
          </div>

          <div className="drawer-section">
            <div className="drawer-section-title">Performance Radar</div>
            <div className="radar-container">
              <svg viewBox="0 0 200 200" style={{ width: "100%", maxWidth: "200px", height: "auto" }}>
                <circle cx="100" cy="100" r="80" fill="none" stroke="#e2e8f0" strokeWidth="1" />
                <circle cx="100" cy="100" r="53" fill="none" stroke="#e2e8f0" strokeWidth="1" />
                <circle cx="100" cy="100" r="26" fill="none" stroke="#e2e8f0" strokeWidth="1" />
                <line x1="100" y1="100" x2="100" y2="20" stroke="#e2e8f0" />
                <line x1="100" y1="100" x2="176" y2="76" stroke="#e2e8f0" />
                <line x1="100" y1="100" x2="147" y2="169" stroke="#e2e8f0" />
                <line x1="100" y1="100" x2="53" y2="169" stroke="#e2e8f0" />
                <line x1="100" y1="100" x2="24" y2="76" stroke="#e2e8f0" />
                <polygon points="100,30 160,70 140,160 60,160 40,70" fill="#0ea5e9" fillOpacity="0.2" stroke="#0ea5e9" strokeWidth="2" />
              </svg>
            </div>
          </div>

          <div className="drawer-section">
            <div className="drawer-section-title">Storico Sonno</div>
            <div className="sleep-chips">
              <span className="sleep-chip accent">7.8h</span>
              <span className="sleep-chip good">8.1h</span>
              <span className="sleep-chip warning">6.9h</span>
            </div>
          </div>

          <div className="drawer-section">
            <div className="drawer-section-title">Livello Stress</div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${Math.min(100, Math.max(12, selectedAthlete?.medical?.stress ?? 40))}%` }} />
            </div>
          </div>
        </div>
      </aside>

      <style jsx global>{`
        :root {
          --bg-main: #f8fafc;
          --bg-white: #ffffff;
          --bg-sidebar: #0f172a;
          --text-primary: #0f172a;
          --text-secondary: #64748b;
          --text-muted: #94a3b8;
          --text-white: #ffffff;
          --border: #e2e8f0;
          --border-light: #f1f5f9;
          --accent: #0ea5e9;
          --accent-light: #e0f2fe;
          --success: #10b981;
          --success-light: #d1fae5;
          --warning: #f59e0b;
          --warning-light: #fef3c7;
          --danger: #ef4444;
          --danger-light: #fee2e2;
        }

        * { box-sizing: border-box; margin: 0; padding: 0; }

        body, html {
          min-height: 100vh;
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
          background: var(--bg-main);
          color: var(--text-primary);
        }

        .dashboard-page {
          display: flex;
        }

        .sidebar {
          width: 260px;
          background: var(--bg-sidebar);
          display: flex;
          flex-direction: column;
          padding: 24px 16px;
          position: fixed;
          top: 0;
          left: 0;
          height: 100vh;
          z-index: 40;
        }

        .logo {
          font-size: 20px;
          font-weight: 700;
          color: var(--text-white);
          letter-spacing: 1px;
          padding: 0 12px;
          margin-bottom: 32px;
        }
        .logo span { color: var(--accent); }

        .nav-section { margin-bottom: 24px; }

        .nav-label {
          font-size: 11px;
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.08em;
          padding: 0 12px;
          margin-bottom: 8px;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          border-radius: 8px;
          color: var(--text-muted);
          font-size: 14px;
          font-weight: 500;
          text-decoration: none;
          transition: all 0.15s ease;
          margin-bottom: 4px;
        }
        .nav-item:hover {
          background: rgba(255,255,255,0.05);
          color: var(--text-white);
        }
        .nav-item.active {
          background: rgba(14, 165, 233, 0.15);
          color: var(--accent);
        }
        .nav-item svg {
          width: 18px;
          height: 18px;
          flex-shrink: 0;
        }

        .nav-spacer { flex: 1; }

        .nav-item.logout {
          color: var(--danger);
          margin-top: auto;
        }
        .nav-item.logout:hover {
          background: rgba(239, 68, 68, 0.1);
        }

        .main {
          flex: 1;
          margin-left: 260px;
          padding: 32px;
          min-height: 100vh;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 32px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .header-title {
          font-size: 28px;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 4px;
        }

        .header-subtitle {
          font-size: 14px;
          color: var(--text-secondary);
        }

        .readiness-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          background: var(--accent-light);
          color: var(--accent);
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
        }
        .readiness-badge::before {
          content: '';
          width: 8px;
          height: 8px;
          background: var(--accent);
          border-radius: 50%;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-bottom: 24px;
        }

        .stat-card {
          background: var(--bg-white);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 20px;
        }

        .stat-label {
          font-size: 12px;
          font-weight: 500;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.04em;
          margin-bottom: 8px;
        }

        .stat-value {
          font-size: 32px;
          font-weight: 700;
          color: var(--text-primary);
        }

        .stat-card.danger .stat-value { color: var(--danger); }
        .stat-card.warning .stat-value { color: var(--warning); }
        .stat-card.success .stat-value { color: var(--success); }

        .dashboard-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 24px;
          margin-bottom: 24px;
        }

        .card {
          background: var(--bg-white);
          border: 1px solid var(--border);
          border-radius: 12px;
          overflow: hidden;
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 24px;
          border-bottom: 1px solid var(--border-light);
        }

        .card-title {
          font-size: 16px;
          font-weight: 600;
          color: var(--text-primary);
        }

        .card-badge {
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          padding: 4px 10px;
          border-radius: 4px;
          background: var(--bg-main);
          color: var(--text-secondary);
        }

        .card-body {
          padding: 24px;
        }

        .status-section {
          margin-bottom: 20px;
        }
        .status-section:last-child { margin-bottom: 0; }

        .status-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          margin-bottom: 12px;
        }
        .status-label.danger { color: var(--danger); }
        .status-label.warning { color: var(--warning); }
        .status-label.success { color: var(--success); }

        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }
        .status-dot.danger { background: var(--danger); }
        .status-dot.warning { background: var(--warning); }
        .status-dot.success { background: var(--success); }

        .player-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 14px 16px;
          background: var(--bg-main);
          border-radius: 8px;
          margin-bottom: 8px;
          cursor: pointer;
          transition: all 0.15s ease;
          border-left: 3px solid transparent;
        }
        .player-row:last-child { margin-bottom: 0; }
        .player-row:hover {
          background: var(--border-light);
          transform: translateX(2px);
        }
        .player-row.danger { border-left-color: var(--danger); }
        .player-row.warning { border-left-color: var(--warning); }
        .player-row.success { border-left-color: var(--success); }

        .player-info {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .player-name {
          font-size: 14px;
          font-weight: 600;
          color: var(--text-primary);
        }

        .player-metrics {
          font-size: 12px;
          color: var(--text-secondary);
        }

        .player-status {
          font-size: 12px;
          font-weight: 600;
          padding: 4px 10px;
          border-radius: 4px;
        }
        .player-status.danger { background: var(--danger-light); color: var(--danger); }
        .player-status.warning { background: var(--warning-light); color: var(--warning); }
        .player-status.success { background: var(--success-light); color: var(--success); }

        .chart-container {
          padding: 20px;
          background: var(--bg-main);
          border-radius: 8px;
          margin-bottom: 20px;
        }

        .chart-label {
          font-size: 12px;
          font-weight: 500;
          color: var(--text-secondary);
          margin-bottom: 16px;
        }

        .module-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
          margin-bottom: 24px;
        }

        .module-card {
          background: var(--bg-white);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 24px;
          transition: all 0.2s ease;
        }
        .module-card:hover {
          border-color: var(--accent);
          box-shadow: 0 4px 12px rgba(14, 165, 233, 0.08);
        }

        .module-icon {
          width: 40px;
          height: 40px;
          background: var(--accent-light);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 16px;
        }
        .module-icon svg {
          width: 20px;
          height: 20px;
          color: var(--accent);
        }

        .module-title {
          font-size: 16px;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 8px;
        }

        .module-desc {
          font-size: 13px;
          color: var(--text-secondary);
          line-height: 1.5;
          margin-bottom: 16px;
        }

        .module-tag {
          display: inline-block;
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          padding: 4px 8px;
          border-radius: 4px;
          background: var(--bg-main);
          color: var(--text-muted);
        }

        .btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 500;
          text-decoration: none;
          border: none;
          cursor: pointer;
          transition: all 0.15s ease;
        }

        .btn-primary {
          background: var(--accent);
          color: white;
        }
        .btn-primary:hover {
          background: #0284c7;
        }

        .athletes-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }

        .athlete-card {
          background: var(--bg-main);
          border-radius: 8px;
          padding: 16px;
          cursor: pointer;
          transition: all 0.15s ease;
          border: 1px solid transparent;
        }
        .athlete-card:hover {
          background: var(--border-light);
          border-color: var(--border);
        }

        .athlete-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 12px;
        }

        .athlete-name {
          font-size: 14px;
          font-weight: 600;
          color: var(--text-primary);
        }

        .athlete-role {
          font-size: 12px;
          color: var(--text-secondary);
          margin-top: 2px;
        }

        .athlete-metrics {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }

        .metric {
          font-size: 11px;
          color: var(--text-muted);
        }
        .metric strong {
          color: var(--text-primary);
          font-weight: 600;
        }

        .drawer-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.4);
          opacity: 0;
          visibility: hidden;
          transition: all 0.3s ease;
          z-index: 45;
        }
        .drawer-overlay.active {
          opacity: 1;
          visibility: visible;
        }

        .drawer {
          position: fixed;
          top: 0;
          right: -480px;
          width: min(480px, 100%);
          height: 100%;
          background: var(--bg-white);
          box-shadow: -8px 0 32px rgba(0,0,0,0.1);
          transition: right 0.3s ease;
          z-index: 50;
          overflow-y: auto;
        }
        .drawer.active {
          right: 0;
        }

        .drawer-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding: 24px;
          border-bottom: 1px solid var(--border);
        }

        .drawer-title {
          font-size: 20px;
          font-weight: 700;
          color: var(--text-primary);
        }

        .drawer-subtitle {
          font-size: 13px;
          color: var(--text-secondary);
          margin-top: 4px;
        }

        .drawer-close {
          background: var(--bg-main);
          border: none;
          width: 36px;
          height: 36px;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-secondary);
          transition: all 0.15s ease;
        }
        .drawer-close:hover {
          background: var(--border);
          color: var(--text-primary);
        }

        .drawer-body {
          padding: 24px;
        }

        .drawer-section {
          margin-bottom: 24px;
        }

        .drawer-section-title {
          font-size: 12px;
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.04em;
          margin-bottom: 12px;
        }

        .drawer-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
        }

        .drawer-stat {
          background: var(--bg-main);
          padding: 16px;
          border-radius: 8px;
          text-align: center;
        }

        .drawer-stat-label {
          font-size: 11px;
          color: var(--text-muted);
          margin-bottom: 4px;
        }

        .drawer-stat-value {
          font-size: 20px;
          font-weight: 700;
          color: var(--text-primary);
        }
        .drawer-stat-value.accent { color: var(--accent); }
        .drawer-stat-value.warning { color: var(--warning); }

        .radar-container {
          background: var(--bg-main);
          border-radius: 8px;
          padding: 20px;
          text-align: center;
        }

        .progress-bar {
          height: 8px;
          background: var(--border-light);
          border-radius: 4px;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--warning), var(--danger));
          border-radius: 4px;
          transition: width 0.3s ease;
        }

        .sleep-chips {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .sleep-chip {
          padding: 8px 12px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 500;
        }
        .sleep-chip.good {
          background: var(--success-light);
          color: var(--success);
        }
        .sleep-chip.warning {
          background: var(--warning-light);
          color: var(--warning);
        }
        .sleep-chip.accent {
          background: var(--accent-light);
          color: var(--accent);
        }

        .empty-state {
          text-align: center;
          padding: 40px 20px;
          color: var(--text-secondary);
        }

        .empty-state p {
          font-size: 14px;
          margin-bottom: 16px;
        }

        @media (max-width: 1200px) {
          .stats-grid { grid-template-columns: repeat(2, 1fr); }
          .athletes-grid { grid-template-columns: repeat(2, 1fr); }
        }

        @media (max-width: 1024px) {
          .dashboard-grid { grid-template-columns: 1fr; }
          .module-grid { grid-template-columns: 1fr; }
        }

        @media (max-width: 768px) {
          .sidebar {
            width: 100%;
            height: auto;
            position: relative;
            padding: 16px;
          }
          .main {
            margin-left: 0;
            padding: 20px;
          }
          body, html {
            display: block;
          }
          .stats-grid { grid-template-columns: 1fr 1fr; }
          .athletes-grid { grid-template-columns: 1fr; }
          .nav-spacer { display: none; }
          .nav-section { display: flex; flex-wrap: wrap; gap: 8px; }
          .nav-item { padding: 10px 14px; }
        }
      `}</style>
    </div>
  );
}
