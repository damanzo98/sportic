"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

export default function ResetPage(){
  const [username,setUsername] = useState('');
  const [oldPass,setOldPass] = useState('');
  const [newPass,setNewPass] = useState('');
  const [confirm,setConfirm] = useState('');
  const [error,setError] = useState('');
  const [loading,setLoading] = useState(false);

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'info') => {
    (window as any).sportric_showToast?.(text, type);
  };

  const doReset = async () => {
    setError('');
    if (!username || !newPass) {
      setError('Inserisci username e nuova password.');
      return;
    }
    if (newPass !== confirm) {
      setError('Le password non corrispondono.');
      return;
    }
    setLoading(true);
    try {
      const body: any = { username, newPassword: newPass };
      if (oldPass) body.oldPassword = oldPass;
      const res = await fetch('/api/auth/reset', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const j = await res.json();
      if (j.ok) {
        showToast('Password aggiornata. Effettua il login.', 'success');
        window.location.href = '/login';
      } else {
        setError(j.error || 'Errore durante l\'operazione.');
      }
    } catch (e) {
      setError('Errore di rete. Riprova più tardi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[color:var(--bg)] px-4 py-10">
      <div className="w-full max-w-md">
        <Card>
          <div className="space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-[color:var(--muted)]">Reset password</p>
              <h1 className="mt-3 text-3xl font-semibold text-[color:var(--text)]">Aggiorna l'accesso</h1>
              <p className="mt-2 text-sm text-[color:var(--muted)]">Inserisci username e la nuova password per continuare.</p>
            </div>
            <div className="space-y-4">
              <Input label="Username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="admin" />
              <Input label="Password attuale (opzionale)" type="password" value={oldPass} onChange={(e) => setOldPass(e.target.value)} placeholder="••••••••" />
              <Input label="Nuova password" type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} placeholder="••••••••" />
              <Input label="Conferma nuova password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="••••••••" />
              {error ? <p className="text-sm text-[color:var(--danger)]">{error}</p> : null}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Button onClick={doReset} disabled={loading}>{loading ? 'Aggiorno...' : 'Aggiorna password'}</Button>
                <a href="/login" className="text-sm text-[color:var(--muted)] underline underline-offset-2">Torna al login</a>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
