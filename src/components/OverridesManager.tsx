"use client"

import React, { useEffect, useState } from 'react';

type Override = { id: string; playerId: string; author?: string; fields: any; createdAt: string };

export default function OverridesManager() {
  const [items, setItems] = useState<Override[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<number>(0);

  const fetchItems = async () => {
    try {
      const res = await fetch('/api/overrides');
      if (!res.ok) return;
      const data = await res.json();
      setItems(data);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchItems(); }, []);

  const patch = async (id: string, fields: any) => {
    try {
      const token = (window as any).__sportric_demo_token || '';
      const res = await fetch('/api/overrides', { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: token ? `Bearer ${token}` : '' }, body: JSON.stringify({ id, fields }) });
      if (!res.ok) throw new Error('patch failed');
      (window as any).sportric_showToast?.('Override aggiornata', 'success');
      fetchItems();
    } catch (e) { (window as any).sportric_showToast?.('Errore', 'error'); }
  };

  const del = async (id: string) => {
    try {
      const token = (window as any).__sportric_demo_token || '';
      const res = await fetch(`/api/overrides?id=${encodeURIComponent(id)}`, { method: 'DELETE', headers: { Authorization: token ? `Bearer ${token}` : '' } });
      if (!res.ok) throw new Error('delete failed');
      (window as any).sportric_showToast?.('Override eliminata', 'success');
      fetchItems();
    } catch (e) { (window as any).sportric_showToast?.('Errore', 'error'); }
  };

  return (
    <div className="mt-4">
      <h4 className="text-sm text-slate-200 mb-2">Gestione Override</h4>
      <div className="space-y-2 max-h-48 overflow-auto">
        {items.map(it => (
          <div key={it.id} className="p-2 bg-slate-900/20 border border-slate-800/40 rounded flex items-center justify-between">
            <div>
              <div className="text-sm font-medium">Player: {it.playerId} — {it.author}</div>
              <div className="text-xs text-slate-400">{new Date(it.createdAt).toLocaleString()}</div>
              <div className="text-sm mt-1">DaysOut: {it.fields?.daysOut ?? '-'}</div>
            </div>
            <div className="flex items-center gap-2">
              {editingId === it.id ? (
                <>
                  <input type="number" value={editValue} onChange={(e)=>setEditValue(Number(e.target.value))} className="w-20 px-2 py-1 rounded bg-slate-800/40" />
                  <button onClick={()=>{ patch(it.id, { daysOut: editValue }); setEditingId(null); }} className="px-2 py-1 rounded bg-cyan-500 text-slate-900">OK</button>
                </>
              ) : (
                <>
                  <button onClick={()=>{ setEditingId(it.id); setEditValue(it.fields?.daysOut ?? 0); }} className="px-2 py-1 rounded bg-slate-800/40">Modifica</button>
                  <button onClick={()=>del(it.id)} className="px-2 py-1 rounded bg-rose-600/20">Elimina</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
