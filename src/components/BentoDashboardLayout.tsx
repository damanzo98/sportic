"use client"

import React, { createContext, useContext, useState } from "react";
// Using simple inline SVGs for icons to avoid external peer deps
import PlayerCardPremium from "./PlayerCardPremium";
import MedicalHologram from "./MedicalHologram";
import PerformanceWidget from "./PerformanceWidget";
import SlideOver from "./SlideOver";
import OverridesManager from "./OverridesManager";

const EditModeContext = createContext({ isEditMode: false, setEditMode: (v: boolean) => {} });
export const useEditMode = () => useContext(EditModeContext);

export default function BentoDashboardLayout({ children }: { children?: React.ReactNode }) {
  const [isEditMode, setEditMode] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all'|'total'|'risk'|'monitor'|'optimal'>('all');
  const [selectedPlayer, setSelectedPlayer] = useState<any | null>(null);

  // Define local Status type to match PlayerCardPremium
  type Status = 'prime' | 'warning' | 'danger' | 'rehab';
  type Player = { id: string; name: string; role: string; img: string; status: Status; morningDataPresent: boolean; daysOut: number; pastInjuries: string[] };

  const players: Player[] = [
    { id: "p1", name: "Luca Ferri", role: "Centrocampista", img: "/uploads/mock_player_1.jpg", status: 'prime', morningDataPresent: true, daysOut: 0, pastInjuries: ["hamstring"] },
    { id: "p2", name: "Marco Riva", role: "Attaccante", img: "/uploads/mock_player_2.jpg", status: 'warning', morningDataPresent: false, daysOut: 4, pastInjuries: ["knee","ankle"] },
    { id: "p3", name: "Andrea Neri", role: "Difensore", img: "/uploads/mock_player_3.jpg", status: 'danger', morningDataPresent: false, daysOut: 12, pastInjuries: ["shoulder"] },
  ];

  return (
    <EditModeContext.Provider value={{ isEditMode, setEditMode }}>
      <div className="min-h-screen h-screen w-full bg-[#0F172A] text-slate-100 antialiased">
        <div className="flex h-full">
          <aside className="w-20 bg-slate-900/40 backdrop-blur-sm border-r border-slate-800/40 p-3 flex flex-col items-center gap-4">
            <div className="text-xs font-semibold tracking-wide">SPORTRIC</div>
            <div className="mt-auto space-y-2">
              <button className="p-2 rounded-lg bg-slate-800/30 hover:bg-slate-800/50">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 15v2"/><path d="M8 7h8"/><path d="M4 12h16"/></svg>
              </button>
              <button onClick={() => setEditMode((s) => !s)} className={`p-2 rounded-lg flex items-center gap-2 ${isEditMode ? 'bg-rose-600/20' : 'bg-slate-800/30'}`}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="18" height="18" rx="2"/></svg>
              </button>
            </div>
          </aside>

          <main className="flex-1 p-4 grid grid-cols-6 grid-rows-6 gap-0 h-full">
            <div className="col-span-6 row-span-1 flex items-center justify-between px-4 py-2">
              <h1 className="text-xl font-semibold">Dashboard — Bento View</h1>
              <div className="flex items-center gap-3">
                <div className="text-sm text-slate-400">{isEditMode ? 'Modalità Modifica' : 'Modalità Osservazione'}</div>
                <button onClick={() => setEditMode((s) => !s)} className="px-3 py-1 rounded-full bg-slate-800/30 hover:bg-slate-800/50 flex items-center gap-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 12h18"/></svg>
                  <span className="text-sm">{isEditMode ? 'Esci' : 'Entra'}</span>
                </button>
              
              </div>
            </div>

            {/* Stat cards row */}
            <div className="col-span-6 row-span-1 grid grid-cols-4 gap-2 px-2">
              {[
                { key: 'total', title: 'Totale Atleti', value: players.length, color: 'cyan' },
                { key: 'risk', title: 'Rischio Clinico', value: players.filter(p=>p.status==='danger').length, color: 'rose' },
                { key: 'monitor', title: 'Da Monitorare', value: players.filter(p=>p.status==='warning').length, color: 'yellow' },
                { key: 'optimal', title: 'Stato Ottimale', value: players.filter(p=>p.status==='prime').length, color: 'green' },
              ].map(card => (
                <div key={card.key} onClick={() => setActiveFilter(card.key as any)} className={`col-span-1 p-3 rounded-lg bg-slate-900/30 border ${activeFilter===card.key? 'ring-2 ring-offset-1': 'border-slate-800/40'} cursor-pointer transform transition hover:scale-105`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-slate-400">{card.title}</div>
                      <div className="text-2xl font-bold">{card.value}</div>
                    </div>
                    <div className={`w-10 h-10 rounded-full ${card.color==='rose'?'bg-rose-500':card.color==='green'?'bg-emerald-400':'bg-cyan-400'} shadow-lg`} />
                  </div>
                </div>
              ))}
            </div>

            {/* Left column: vertical list of player cards (Bento cells) */}
            <section className="col-span-2 row-span-5 grid grid-rows-5 gap-0 overflow-auto">
              {players
                .filter(p => {
                  if (activeFilter === 'all' || activeFilter === 'total') return true;
                  if (activeFilter === 'risk') return p.status === 'danger';
                  if (activeFilter === 'monitor') return p.status === 'warning';
                  if (activeFilter === 'optimal') return p.status === 'prime';
                  return true;
                })
                .map((p) => (
                  <div key={p.id} className="row-span-1 p-2">
                    <PlayerCardPremium {...p} onClick={() => setSelectedPlayer(p)} />
                  </div>
                ))}
            </section>

            <section className="col-span-3 row-span-3 p-2 flex items-stretch">
              <PerformanceWidget players={players} />
            </section>

            <section className="col-span-3 row-span-2 p-2">
              <div className="w-full h-full bg-slate-900/30 backdrop-blur-md border border-slate-800/40 rounded-lg p-4 overflow-auto flex flex-col">
                <div className="flex-1">{children}</div>
                <OverridesManager />
              </div>
            </section>

            <section className="col-span-6 row-span-1 p-2 flex gap-2">
              <div className="flex-1 bg-slate-900/30 backdrop-blur-md border border-slate-800/40 rounded-lg p-3">Metric Widget 1</div>
              <div className="flex-1 bg-slate-900/30 backdrop-blur-md border border-slate-800/40 rounded-lg p-3">Metric Widget 2</div>
            </section>
          </main>
        </div>
        {selectedPlayer && <SlideOver player={selectedPlayer} onClose={() => setSelectedPlayer(null)} />}
      </div>
    </EditModeContext.Provider>
  );
}
