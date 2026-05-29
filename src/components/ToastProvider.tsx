"use client";

import React, { useEffect, useState } from 'react';

type TMsg = { id: string; text: string; type?: 'info'|'success'|'error' };

export default function ToastProvider({ children }: { children: React.ReactNode }){
  const [msgs, setMsgs] = useState<TMsg[]>([]);

  useEffect(()=>{
    (window as any).sportric_showToast = (text: string, type: TMsg['type']='info') => {
      const id = Date.now().toString(36)+Math.random().toString(36).slice(2,6);
      const toast = { id, text, type };
      setMsgs((prev) => [...prev, toast]);
      setTimeout(() => {
        setMsgs((prev) => prev.filter((item) => item.id !== id));
      }, 5000);
    };
    return () => { (window as any).sportric_showToast = undefined; };
  }, []);

  return (
    <>
      {children}
      <div className="fixed right-4 top-4 z-50 flex max-w-sm flex-col gap-3">
        {msgs.map((m) => (
          <div
            key={m.id}
            className={`group flex items-start justify-between gap-3 rounded-3xl border px-4 py-4 transition ${m.type==='error'? 'border-[color:var(--danger)] bg-[color:var(--surface)] text-[color:var(--text)]': m.type==='success'? 'border-[color:var(--success)] bg-[color:var(--surface)] text-[color:var(--text)]': 'border-[color:var(--border)] bg-[color:var(--surface)] text-[color:var(--text)]'}`}
          >
            <div className="space-y-1">
              <p className="text-sm font-semibold">{m.type === 'error' ? 'Errore' : m.type === 'success' ? 'Successo' : 'Info'}</p>
              <p className="text-sm leading-5">{m.text}</p>
            </div>
            <button onClick={() => setMsgs((prev) => prev.filter((item) => item.id !== m.id))} className="rounded-full p-2 text-[color:var(--muted)] transition hover:bg-[color:var(--border)]">
              ×
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
