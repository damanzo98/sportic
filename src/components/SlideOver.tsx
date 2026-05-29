"use client"

import React, { useState } from 'react';
import { motion } from 'framer-motion';

export default function SlideOver({ player, onClose }: { player: any; onClose: () => void }) {
  const [isEdit, setIsEdit] = useState(false);
  const [local, setLocal] = useState({ daysOut: player.daysOut ?? 0, status: player.status });
  const [overrideId, setOverrideId] = useState<string | null>(null);

  // load existing override for this player
  React.useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch('/api/overrides');
        if (!res.ok) return;
        const items = await res.json();
        const mine = items.find((it: any) => it.playerId === player.id);
        if (mounted && mine) {
          setOverrideId(mine.id);
          setLocal({ daysOut: mine.fields?.daysOut ?? player.daysOut ?? 0, status: mine.fields?.status ?? player.status });
        }
      } catch (e) {
        // ignore
      }
    })();
    return () => { mounted = false };
  }, [player.id]);

  const saveLocal = async () => {
    setIsEdit(false);
    try {
      const token = (window as any).__sportric_demo_token || '';
      if (overrideId) {
        const res = await fetch('/api/overrides', { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: token ? `Bearer ${token}` : '' }, body: JSON.stringify({ id: overrideId, fields: local }) });
        if (!res.ok) throw new Error('patch failed');
        (window as any).sportric_showToast?.('Override aggiornata', 'success');
      } else {
        const res = await fetch('/api/overrides', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: token ? `Bearer ${token}` : '' }, body: JSON.stringify({ playerId: player.id, fields: local, author: 'coach-ui' }) });
        if (!res.ok) throw new Error('create failed');
        (window as any).sportric_showToast?.('Override creata', 'success');
      }
    } catch (e) {
      (window as any).sportric_showToast?.('Errore salvataggio', 'error');
      console.error(e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* backdrop */}
      <div onClick={onClose} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

      <motion.aside initial={{ x: 300 }} animate={{ x: 0 }} exit={{ x: 300 }} className="relative ml-auto w-96 h-full bg-[#0F172A] border-l border-slate-800/40 p-6">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold">{player.name}</h3>
            <div className="text-sm text-slate-400">{player.role}</div>
          </div>
          <div className="space-x-2">
            <button onClick={() => setIsEdit((s)=>!s)} className="px-3 py-1 rounded bg-slate-800/30">{isEdit ? 'Annulla' : 'Modifica Dati'}</button>
            <button onClick={onClose} className="px-3 py-1 rounded bg-rose-600/20">Chiudi</button>
          </div>
        </div>

        <div className="mt-6">
          <div className="w-full h-40 rounded-lg overflow-hidden mb-4">
            <img src={player.img} alt={player.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0F172A]" />
          </div>

          <div className="space-y-4">
            <div>
              <div className="text-sm text-slate-400">Giorni stimati stop</div>
              {isEdit ? (
                <input type="number" value={local.daysOut} onChange={(e)=>setLocal({...local, daysOut: Number(e.target.value)})} className="w-full mt-1 px-3 py-2 bg-slate-800/40 rounded border border-slate-700" />
              ) : (
                <div className="text-xl font-medium">{local.daysOut} gg</div>
              )}
            </div>

            <div>
              <div className="text-sm text-slate-400">Stato</div>
              {isEdit ? (
                <select value={local.status} onChange={(e)=>setLocal({...local, status: e.target.value})} className="w-full mt-1 px-3 py-2 bg-slate-800/40 rounded border border-slate-700">
                  <option value="prime">Prime</option>
                  <option value="warning">Warning</option>
                  <option value="danger">Danger</option>
                  <option value="rehab">Rehab</option>
                </select>
              ) : (
                <div className="text-sm text-slate-200">{local.status}</div>
              )}
            </div>

            <div className="pt-4">
              {isEdit && <button onClick={saveLocal} className="px-4 py-2 rounded bg-cyan-500 text-slate-900">Salva modifiche</button>}
            </div>
          </div>
        </div>
      </motion.aside>
    </div>
  );
}
