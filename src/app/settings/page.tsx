"use client";

import { useEffect, useState } from "react";

export default function SettingsPage() {
  const [current, setCurrent] = useState('');
  const [newSecret, setNewSecret] = useState('');
  const [authKey, setAuthKey] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(()=>{
    const k = window.localStorage.getItem('sportric_secret');
    if (k) setAuthKey(k);
  },[]);

  const saveSecret = async () => {
    setMessage(null);
    const key = authKey || prompt('Inserisci secret attuale per autenticare');
    if (!key) return setMessage('Operazione annullata');
    try {
      const res = await fetch('/api/settings', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-sportric-secret': key }, body: JSON.stringify({ secret: newSecret }) });
      const j = await res.json();
      if (j.ok) {
        window.localStorage.setItem('sportric_secret', newSecret);
        setAuthKey(newSecret);
        setMessage('Secret aggiornato');
      } else setMessage('Errore: ' + (j.error || 'unknown'));
    } catch (e) { setMessage('Errore: '+String(e)); }
  };

  return (
    <div className="space-y-6 p-6">
      <h2 className="text-2xl font-semibold text-[color:var(--text)]">Impostazioni</h2>
      <div className="rounded-2xl bg-slate-900 p-4">
        <div className="text-sm text-[color:var(--muted)]">Chiave corrente (solo dev)</div>
        <div className="mt-2 flex items-center gap-2">
          <input value={authKey ?? ''} onChange={(e)=> setAuthKey(e.target.value)} placeholder="Inserisci secret" className="rounded bg-[color:var(--surface)] px-3 py-2" />
          <button onClick={()=> { if(authKey) window.localStorage.setItem('sportric_secret', authKey); setMessage('Key salvata localmente'); }} className="rounded px-3 py-2 bg-cyan-500">Salva localmente</button>
        </div>
      </div>

      <div className="rounded-2xl bg-slate-900 p-4">
        <div className="text-sm text-[color:var(--muted)]">Aggiorna server secret</div>
        <div className="mt-2 flex items-center gap-2">
          <input value={newSecret} onChange={(e)=> setNewSecret(e.target.value)} placeholder="Nuovo secret (min 6 caratteri)" className="rounded bg-[color:var(--surface)] px-3 py-2 flex-1" />
          <button onClick={saveSecret} className="rounded px-3 py-2 bg-emerald-500">Aggiorna</button>
        </div>
        {message && <div className="mt-2 text-sm text-[color:var(--muted)]">{message}</div>}
      </div>
    </div>
  );
}
