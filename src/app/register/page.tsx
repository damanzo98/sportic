"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

export default function RegisterPage(){
  const [username,setUsername] = useState('');
  const [password,setPassword] = useState('');
  const [confirm,setConfirm] = useState('');
  const [error,setError] = useState('');
  const [loading,setLoading] = useState(false);

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'info') => {
    (window as any).sportric_showToast?.(text, type);
  };

  const doRegister = async () => {
    setError('');
    if (!username || !password) {
      setError('Inserisci username e password.');
      return;
    }
    if (password !== confirm) {
      setError('Le password non corrispondono.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
      const j = await res.json();
      if (j.ok) {
        showToast('Registrazione completata. Effettua il login.', 'success');
        window.location.href = '/login';
      } else {
        setError(j.error || 'Errore durante la registrazione.');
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
              <p className="text-xs uppercase tracking-[0.35em] text-[color:var(--muted)]">Nuovo account</p>
              <h1 className="mt-3 text-3xl font-semibold text-[color:var(--text)]">Registrati</h1>
              <p className="mt-2 text-sm text-[color:var(--muted)]">Crea un accesso per iniziare a usare la dashboard del team.</p>
            </div>

            <div className="space-y-4">
              <Input label="Username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="es. giorgio" />
              <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
              <Input label="Conferma password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="••••••••" />
              {error ? <p className="text-sm text-[color:var(--danger)]">{error}</p> : null}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Button onClick={doRegister} disabled={loading}>{loading ? 'Sto creando...' : 'Registrati'}</Button>
                <a href="/login" className="text-sm text-[color:var(--muted)] underline underline-offset-2">Hai già un account? Login</a>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
