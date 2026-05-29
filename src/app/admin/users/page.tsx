"use client";

import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

type User = { username: string; role: string };

function decodeToken(token: string | null) {
  if (!token) return null;
  try {
    const [, payload] = token.split('.');
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(atob(base64).split('').map((c) => `%${('00' + c.charCodeAt(0).toString(16)).slice(-2)}`).join(''));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export default function UsersAdmin(){
  const [users,setUsers] = useState<User[]>([]);
  const [loading,setLoading] = useState(false);
  const [newUser,setNewUser] = useState('');
  const [newPass,setNewPass] = useState('');
  const [newRole,setNewRole] = useState('user');
  const [query,setQuery] = useState('');
  const [sort, setSort] = useState<'asc' | 'desc'>('asc');
  const [error,setError] = useState('');
  const token = typeof window !== 'undefined' ? window.localStorage.getItem('sportric_token') : null;
  const currentUser = useMemo(() => decodeToken(token), [token]);

  const authHeader = typeof window !== 'undefined' ? { authorization: 'Bearer ' + (window.localStorage.getItem('sportric_token') || '') } : { authorization: '' };

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'info') => {
    if (typeof window === 'undefined') return;
    (window as any).sportric_showToast?.(text, type);
  };

  const fetchUsers = async ()=>{
    setLoading(true);
    try {
      const res = await fetch('/api/users', { headers: authHeader });
      const j = await res.json();
      if (j.ok) setUsers(j.users || []);
      else showToast('Errore nel fetch utenti: '+(j.error||''), 'error');
    } catch (e) { showToast('Errore: '+String(e), 'error'); }
    setLoading(false);
  };

  useEffect(()=>{ fetchUsers(); }, []);

  const filteredUsers = useMemo(() => {
    const result = users.filter((user) => user.username.toLowerCase().includes(query.toLowerCase()));
    return result.sort((a, b) => sort === 'asc' ? a.username.localeCompare(b.username) : b.username.localeCompare(a.username));
  }, [users, query, sort]);

  const doCreate = async ()=>{
    setError('');
    if (!newUser || !newPass) { setError('Username e password sono richiesti.'); return; }
    try {
      const res = await fetch('/api/users', { method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeader }, body: JSON.stringify({ action: 'create', username: newUser, password: newPass, role: newRole }) });
      const j = await res.json();
      if (j.ok) { showToast('Utente creato', 'success'); setNewUser(''); setNewPass(''); fetchUsers(); }
      else { setError(j.error || 'Impossibile creare utente'); }
    } catch (e) { setError('Errore di rete.'); }
  };

  const doDelete = async (username: string)=>{
    if (currentUser?.username === username) {
      showToast('Non puoi eliminare l' + "'" + 'utente con cui sei loggato', 'error');
      return;
    }
    if (!confirm('Eliminare '+username+'?')) return;
    try {
      const res = await fetch('/api/users', { method: 'DELETE', headers: { 'Content-Type': 'application/json', ...authHeader }, body: JSON.stringify({ username }) });
      const j = await res.json();
      if (j.ok) { showToast('Utente eliminato', 'success'); fetchUsers(); }
      else showToast('Errore: '+(j.error||''),'error');
    } catch (e) { showToast('Errore: '+String(e),'error'); }
  };

  const doSetPassword = async (username: string)=>{
    const p = prompt('Nuova password per '+username);
    if (!p) return;
    try {
      const res = await fetch('/api/users', { method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeader }, body: JSON.stringify({ action: 'setPassword', username, password: p }) });
      const j = await res.json();
      if (j.ok) showToast('Password aggiornata', 'success'); else showToast('Errore: '+(j.error||''),'error');
    } catch (e) { showToast('Errore: '+String(e),'error'); }
  };

  const doChangeRole = async (username: string, role: string)=>{
    if (currentUser?.username === username && role !== 'admin') {
      showToast('Non puoi rimuovere il tuo ruolo admin direttamente.', 'error');
      return;
    }
    try {
      const res = await fetch('/api/users', { method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeader }, body: JSON.stringify({ action: 'updateRole', username, role }) });
      const j = await res.json();
      if (j.ok) { showToast('Ruolo aggiornato', 'success'); fetchUsers(); }
      else showToast('Errore: '+(j.error||''),'error');
    } catch (e) { showToast('Errore: '+String(e),'error'); }
  };

  return (
    <div className="space-y-6">
      <Card title="Crea nuovo utente">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Username" value={newUser} onChange={(e) => setNewUser(e.target.value)} placeholder="es. andrea" />
          <Input label="Password" type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} placeholder="••••••••" />
          <div className="sm:col-span-2">
            <label className="block text-sm text-[color:var(--muted)]">Ruolo</label>
            <select value={newRole} onChange={(e) => setNewRole(e.target.value)} className="mt-2 w-full rounded-2xl border border-[color:var(--border)] bg-slate-950/90 px-4 py-3 text-[color:var(--text)] outline-none">
              <option value="user">user</option>
              <option value="admin">admin</option>
            </select>
          </div>
          <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
            <Button onClick={doCreate} disabled={loading}>{loading ? 'Creazione...' : 'Crea utente'}</Button>
            <Button variant="secondary" onClick={fetchUsers}>Ricarica lista</Button>
            {error ? <p className="text-sm text-rose-300">{error}</p> : null}
          </div>
        </div>
      </Card>

      <Card title="Utenti registrati">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Input label="Cerca utenti" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cerca per username" />
          <div className="flex items-center gap-3">
            <span className="text-sm text-[color:var(--muted)]">Ordina:</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as 'asc'|'desc')} className="rounded-2xl border border-[color:var(--border)] bg-slate-950/90 px-4 py-3 text-[color:var(--text)] outline-none">
              <option value="asc">A → Z</option>
              <option value="desc">Z → A</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div>Caricamento...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm text-[color:var(--muted)]">
              <thead>
                <tr className="border-b border-[color:var(--border)] text-[color:var(--muted)]">
                  <th className="py-3 px-3">Username</th>
                  <th className="py-3 px-3">Ruolo</th>
                  <th className="py-3 px-3">Azioni</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const canDelete = u.username !== currentUser?.username;
                  return (
                    <tr key={u.username} className="border-b border-[color:var(--border)]">
                      <td className="py-3 px-3 text-[color:var(--text)]">{u.username}</td>
                      <td className="py-3 px-3">
                        <select value={u.role} onChange={(e) => doChangeRole(u.username, e.target.value)} className="rounded-2xl border border-[color:var(--border)] bg-slate-950/90 px-3 py-2 text-[color:var(--text)] outline-none">
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="py-3 px-3 space-x-2">
                        <Button variant="secondary" size="sm" onClick={() => doSetPassword(u.username)}>Set PW</Button>
                        <Button variant="danger" size="sm" onClick={() => doDelete(u.username)} disabled={!canDelete}>Elimina</Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
