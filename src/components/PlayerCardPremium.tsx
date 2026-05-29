"use client"

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useEditMode } from "./BentoDashboardLayout";

type Status = "prime" | "warning" | "danger" | "rehab";

type Props = {
  id: string;
  name: string;
  role: string;
  img: string;
  status: Status;
  morningDataPresent: boolean;
  daysOut: number;
  pastInjuries?: string[];
};

const statusColor: Record<Status, string> = { prime: "#22c55e", warning: "#f59e0b", danger: "#ef4444", rehab: "#60a5fa" };

export default function PlayerCardPremium(props: Props & { onClick?: () => void }) {
  const { isEditMode } = useEditMode();
  const [localDays, setLocalDays] = useState<number | string>(props.daysOut || 0);
  const [saving, setSaving] = useState(false);
  const [applied, setApplied] = useState<{ daysOut?: number } | null>(null);
  const [appliedId, setAppliedId] = useState<string | null>(null);

  // on mount load overrides from API and merge
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch('/api/overrides');
        if (!res.ok) return;
        const items = await res.json();
        // find latest override for this player
        const mine = items.find((it: any) => it.playerId === props.id);
        if (mounted && mine) {
          setApplied(mine.fields || null);
          if (mine.fields?.daysOut != null) setLocalDays(mine.fields.daysOut);
          // store override id in state
          setAppliedId(mine.id);
        }
      } catch (e) {
        // ignore for demo
      }
    })();
    return () => { mounted = false };
  }, [props.id]);

  // applied override id
  const [appliedId, setAppliedId] = useState<string | null>(null);

  const saveOverride = async () => {
    setSaving(true);
    try {
      const token = (window as any).__sportric_demo_token || '';
      const res = await fetch('/api/overrides', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: token ? `Bearer ${token}` : '' },
        body: JSON.stringify({ playerId: props.id, fields: { daysOut: Number(localDays) }, author: 'coach-ui' }),
      });
      if (!res.ok) throw new Error('save failed');
      const entry = await res.json();
      setApplied(entry.fields || null);
      setAppliedId(entry.id || null);
      (window as any).sportric_showToast?.('Override salvata', 'success');
    } catch (e) {
      (window as any).sportric_showToast?.('Errore salvataggio', 'error');
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      onClick={props.onClick}
      className="relative h-56 w-full rounded-lg overflow-hidden bg-slate-900/30 border border-slate-800/40 cursor-pointer transform transition hover:scale-105">
      <div aria-hidden style={{ boxShadow: `0 0 60px ${statusColor[props.status]}44` }} className="absolute -top-8 -left-8 w-48 h-48 rounded-full blur-2xl opacity-70 pointer-events-none" />
      <div className="absolute inset-0">
        <img src={props.img} alt={props.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0F172A] opacity-90" />
      </div>

      <div className="absolute top-3 left-3 flex items-center gap-2">
        <svg width="52" height="52" viewBox="0 0 52 52" className="rounded-full">
          <circle cx="26" cy="26" r="24" stroke={props.morningDataPresent ? '#22c55e' : '#ef4444'} strokeWidth="3" fill="none" className={props.morningDataPresent ? '' : 'animate-pulse'} />
        </svg>
        <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-700"><img src={props.img} alt="avatar" className="w-full h-full object-cover" /></div>
      </div>

      <div className="absolute bottom-3 left-3 right-3 text-left">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-base font-semibold">{props.name}</div>
            <div className="text-sm text-slate-400">{props.role}</div>
          </div>
          <div className="flex items-center gap-2">
            <span style={{ background: statusColor[props.status], boxShadow: `0 6px 20px ${statusColor[props.status]}55` }} className="px-3 py-1 rounded-full text-xs font-medium text-slate-900">{props.status.toUpperCase()}</span>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="text-sm text-slate-300">Giorni stimati stop</div>
          <div>
            <AnimatePresence>
              {isEditMode ? (
                <div className="flex items-center gap-2">
                  <motion.input key="input-days" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} type="number" value={String(localDays)} onChange={(e) => setLocalDays(e.target.value)} className="w-20 px-2 py-1 rounded bg-slate-800/60 border border-slate-700 text-slate-100" />
                  <button onClick={saveOverride} disabled={saving} className="px-2 py-1 rounded bg-cyan-500 text-slate-900 text-xs font-medium hover:opacity-90 disabled:opacity-50">{saving ? 'Salvando...' : 'Salva'}</button>
                </div>
              ) : (
                <motion.div key="static-days" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><div className="text-sm font-medium">{applied?.daysOut ?? props.daysOut} gg</div></motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
