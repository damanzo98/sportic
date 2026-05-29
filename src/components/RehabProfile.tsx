"use client"

import React from "react";
import { motion } from "framer-motion";

type Step = { id: string; title: string; desc?: string; done?: boolean };

export default function RehabProfile({ playerName = "Atleta", steps }: { playerName?: string; steps?: Step[] }) {
  const list: Step[] = steps || [ { id: 's1', title: 'Valutazione Medica', desc: 'Esame iniziale', done: true }, { id: 's2', title: 'Terapia', desc: 'Esercizi', done: true }, { id: 's3', title: 'Corsa Controllata', desc: 'Incremento progressivo' }, { id: 's4', title: 'Gruppo', desc: 'Sessioni team' }, { id: 's5', title: 'Return To Play', desc: 'Reintegro' } ];

  return (
    <div className="w-full h-full">
      <div className="flex items-center justify-between mb-4"><div><h3 className="text-lg font-semibold text-cyan-200">Rehab — {playerName}</h3><div className="text-sm text-cyan-100/70">Percorso di rientro</div></div></div>
      <div className="space-y-4">
        {list.map((step, idx) => (
          <motion.div key={step.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.08 }} className="flex items-start gap-4">
            <div className="flex flex-col items-center">
              <div style={{ boxShadow: step.done ? '0 8px 30px rgba(96,165,250,0.18)' : undefined }} className={`w-8 h-8 rounded-full flex items-center justify-center ${step.done ? 'bg-cyan-400/90 text-slate-900' : 'bg-slate-800/40 text-cyan-300'}`}>{step.done ? '✓' : idx + 1}</div>
              {idx < list.length - 1 && <div className="w-px h-12 bg-slate-700/40 mt-2" />}
            </div>
            <div className="flex-1"><div className="flex items-center justify-between"><div className="font-medium text-cyan-100">{step.title}</div><div className="text-xs text-cyan-100/60">{step.done ? 'Completato' : 'In corso'}</div></div><div className="text-sm text-cyan-100/60">{step.desc}</div></div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
