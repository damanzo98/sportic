"use client";

import { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAthletes } from "@/lib/useAthletes";
import type { Atleta } from "@/lib/data";
import Tooltip from "@/components/Tooltip";
import Badge from "@/components/Badge";

function downloadJSON(data: any, filename = "athletes.json") {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AthleteEditor() {
  const { list, setList, add, update, remove, reset } = useAthletes();
  const [editing, setEditing] = useState<Atleta | null>(null);
  const [form, setForm] = useState<Partial<Atleta> | null>(null);
  const [errors, setErrors] = useState<Record<string,string>>({});
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [importPreview, setImportPreview] = useState<any[] | null>(null);
  const [importKeys, setImportKeys] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Record<string,string>>({});
  const [importMode, setImportMode] = useState<'overwrite' | 'merge'>('merge');
  const [showDiff, setShowDiff] = useState(false);
  const [importDiff, setImportDiff] = useState<{ toUpdate: Atleta[]; toCreate: Atleta[] }>({ toUpdate: [], toCreate: [] });

  const empty: Partial<Atleta> = { id: Date.now(), name: "", age: 18, photo: "", role: "", status: "optimal", acwr: 1.0, hrvDrop: 0, nextSession: "", medical: { hrv: 60, asymmetries: [], readiness: 80, sleep: 7, stress: 20 }, workload: [] };

  const validateForm = (candidate: Partial<Atleta> | null) => {
    const nextErrors: Record<string,string> = {};
    if (!candidate) return nextErrors;

    const name = String(candidate.name ?? "").trim();
    if (name.length < 2) nextErrors.name = 'Nome minimo 2 caratteri';

    const acwr = Number(candidate.acwr ?? 0);
    if (isNaN(acwr) || acwr <= 0 || acwr > 3) nextErrors.acwr = 'ACWR deve essere un numero valido';

    const hrv = Number(candidate.medical?.hrv ?? 0);
    if (isNaN(hrv) || hrv < 0 || hrv > 200) nextErrors.hrv = 'HRV deve essere 0-200';

    const readiness = Number(candidate.medical?.readiness ?? -1);
    if (isNaN(readiness) || readiness < 0 || readiness > 100) nextErrors.readiness = 'Readiness deve essere 0-100';

    const age = Number(candidate.age ?? 0);
    if (isNaN(age) || age < 10 || age > 90) nextErrors.age = 'Età deve essere compresa tra 10 e 90';

    return nextErrors;
  };

  const startNew = () => {
    setEditing(empty as Atleta);
    setErrors({});
  };
  const startEdit = (a: Atleta) => {
    setEditing(a);
    setErrors({});
  };

  useEffect(() => {
    if (editing) setForm({ ...editing });
    else setForm(null);
    setErrors({});
  }, [editing]);

  useEffect(() => {
    setErrors(validateForm(form));
  }, [form]);

  const isExistingAthlete = editing ? list.some((item) => item.id === editing.id) : false;

  useEffect(() => {
    if (!importPreview) { setImportDiff({ toUpdate: [], toCreate: [] }); return; }
    // compute mapped preview according to current mapping
    const mapped = importPreview.map((it: any, idx: number) => {
      return {
        id: Number(it[mapping['id'] || 'id']) || Date.now() + idx,
        name: String(it[mapping['name']] || it['name'] || `Atleta ${idx}`),
        age: Number(it[mapping['age']] || it['age'] || 18),
        role: String(it[mapping['role']] || it['role'] || 'player'),
        status: String(it[mapping['status']] || it['status'] || 'optimal'),
        acwr: Number(it['acwr'] || 1),
        medical: { hrv: Number(it['hrv'] || 60), asymmetries: [], readiness: Number(it[mapping['readiness']] || it['readiness'] || 80), sleep: Number(it['sleep'] || 7), stress: Number(it['stress'] || 20) },
        photo: String(it[mapping['photo']] || it['photo'] || '/default.png'),
        hrvDrop: Number(it['hrvDrop'] || 0),
        nextSession: String(it['nextSession'] || ''),
        workload: []
      } as Atleta;
    });
    const toUpdate: Atleta[] = [];
    const toCreate: Atleta[] = [];
    mapped.forEach((m) => {
      const byId = list.find((e) => e.id === m.id);
      if (byId) toUpdate.push({ before: byId, after: { ...byId, ...m } } as any);
      else {
        const byName = list.find((e) => e.name && e.name.toLowerCase() === String(m.name || '').toLowerCase());
        if (byName) toUpdate.push({ before: byName, after: { ...byName, ...m } } as any);
        else toCreate.push(m);
      }
    });
    setImportDiff({ toUpdate, toCreate });
  }, [importPreview, mapping, list]);

  const handleImportJSON = async (file: File | null) => {
    if (!file) return;
    try {
      const txt = await file.text();
      const parsed = JSON.parse(txt);
      if (!Array.isArray(parsed)) throw new Error("Invalid format: expected array of athletes");
      setImportPreview(parsed.slice(0, 50));
      // gather keys
      const keys = Array.from(new Set(parsed.flatMap((it: any) => Object.keys(it)))).slice(0, 50);
      setImportKeys(keys);
      // default mapping: prefer obvious names
      const prefer = (cands: string[]) => keys.find(k => cands.includes(k.toLowerCase())) || keys[0] || '';
      setMapping({
        name: prefer(['name','nome','fullname','full_name','athlete']),
        age: prefer(['age','eta']),
        photo: prefer(['photo','image','avatar','foto','picture']),
        role: prefer(['role','ruolo','position']),
        status: prefer(['status','stato']),
        readiness: prefer(['readiness','readyness','fitness','score'])
      });
    } catch (e) {
      alert("Errore importazione: " + String(e));
    }
  };

  const applyImportMapping = () => {
    if (!importPreview) return;
    const mapped = importPreview.map((it: any, idx: number) => {
      const obj: any = {
        id: Number(it[mapping['id'] || 'id']) || Date.now() + idx,
        name: String(it[mapping['name']] || it['name'] || `Atleta ${idx}`),
        age: Number(it[mapping['age']] || it['age'] || 18),
        photo: String(it[mapping['photo']] || it['photo'] || '/default.png'),
        role: String(it[mapping['role']] || it['role'] || 'player'),
        status: String(it[mapping['status']] || it['status'] || 'optimal'),
        acwr: Number(it['acwr'] || 1),
        hrvDrop: Number(it['hrvDrop'] || 0),
        nextSession: String(it['nextSession'] || ''),
        medical: { hrv: Number(it['hrv'] || 60), asymmetries: [], readiness: Number(it[mapping['readiness']] || it['readiness'] || 80), sleep: Number(it['sleep'] || 7), stress: Number(it['stress'] || 20) },
        workload: []
      } as Atleta;
      return obj;
    });
    if (importMode === 'overwrite') {
      setList(mapped);
    } else {
      // merge: update by id, then by name, else append
      const existing = [...list];
      mapped.forEach((m) => {
        const byId = existing.findIndex((e) => e.id === m.id);
        if (byId >= 0) existing[byId] = { ...existing[byId], ...m };
        else {
          const byName = existing.findIndex((e) => e.name && e.name.toLowerCase() === String(m.name || '').toLowerCase());
          if (byName >= 0) existing[byName] = { ...existing[byName], ...m };
          else existing.push(m);
        }
      });
      setList(existing);
    }
    setImportPreview(null);
    alert('Importazione applicata con mapping');
  };

  const handleBackupServer = async () => {
    try {
      const token = window.localStorage.getItem('sportric_token');
      const headers: Record<string,string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;
      else headers['x-sportric-secret'] = (process.env.NEXT_PUBLIC_SPORTRIC_SECRET || 'dev-secret');
      const res = await fetch('/api/athletes', { method: 'POST', headers, body: JSON.stringify(list) });
      const json = await res.json();
      if (json?.ok) alert('Backup inviato al server');
      else alert('Backup fallito: ' + (json?.error || 'unknown'));
    } catch (e) {
      alert('Errore backup: ' + String(e));
    }
  };

  const handleRestoreServer = async () => {
    try {
      const res = await fetch('/api/athletes');
      const data = await res.json();
      if (Array.isArray(data)) {
        setList(data);
        alert('Ripristino completato');
      } else alert('Formato dati non valido');
    } catch (e) {
      alert('Errore ripristino: ' + String(e));
    }
  };

  return (
    <div className="space-y-6">
          <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-slate-100">Gestione Atleti</h2>
        <div className="flex gap-2 items-center">
          <label className="rounded-3xl bg-slate-800 px-3 py-2 text-sm cursor-pointer">
            Importa JSON
            <input type="file" accept="application/json" onChange={(e) => handleImportJSON(e.target.files?.[0] ?? null)} className="hidden" />
          </label>
          <button onClick={() => downloadJSON(list)} className="rounded-3xl bg-slate-800 px-4 py-2 text-sm">Esporta JSON</button>
          <button onClick={handleBackupServer} className="rounded-3xl bg-slate-700 px-3 py-2 text-sm">Backup server</button>
          <button onClick={handleRestoreServer} className="rounded-3xl bg-slate-700 px-3 py-2 text-sm">Ripristina server</button>
          <button onClick={startNew} className="rounded-3xl bg-cyan-500 px-4 py-2 text-sm text-slate-950">Nuovo Atleta</button>
        </div>
      </div>
      {importPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[80vh] w-full max-w-4xl overflow-auto rounded-2xl bg-slate-900 p-6">
            <h3 className="text-lg font-semibold text-white">Anteprima import ({importPreview.length} elementi)</h3>
            <p className="text-sm text-slate-400">Mappa i campi dell'import agli attributi interni, poi conferma.</p>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-300">Campi trovati</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {importKeys.map(k => <span key={k} className="rounded px-2 py-1 bg-slate-800 text-xs">{k}</span>)}
                </div>
              </div>
              <div>
                <p className="text-sm text-slate-300">Mappatura</p>
                <div className="mt-2 space-y-2">
                  {['name','age','photo','role','status','readiness'].map(field => (
                    <div key={field} className="flex items-center gap-2">
                      <div className="w-24 text-sm text-slate-300">{field}</div>
                      <select value={mapping[field] || ''} onChange={(e) => setMapping(m => ({ ...m, [field]: e.target.value }))} className="flex-1 rounded bg-slate-800 px-2 py-1">
                        <option value="">--</option>
                        {importKeys.map(k => <option key={k} value={k}>{k}</option>)}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-4">
              <div>
                <p className="text-sm text-slate-300">Modalità import</p>
                <div className="mt-2 flex gap-2">
                  <label className="flex items-center gap-2 text-sm"><input type="radio" name="importMode" checked={importMode==='merge'} onChange={()=>setImportMode('merge')} /> Unisci (merge)</label>
                  <label className="flex items-center gap-2 text-sm"><input type="radio" name="importMode" checked={importMode==='overwrite'} onChange={()=>setImportMode('overwrite')} /> Sovrascrivi (overwrite)</label>
                </div>
              </div>
              <div className="ml-auto text-sm text-slate-400">Elementi da importare: {importPreview.length}</div>
            </div>
            <div className="mt-6">
              <p className="text-sm text-slate-300">Esempio mappato (primi 5):</p>
              <div className="mt-3 space-y-2">
                {importPreview.slice(0,5).map((it, idx) => {
                  const mapped = {
                    name: it[mapping['name']] || it['name'] || '(n/a)',
                    age: it[mapping['age']] || it['age'] || '(n/a)',
                    photo: it[mapping['photo']] || it['photo'] || '(n/a)'
                  };
                  return (
                    <div key={idx} className="rounded bg-slate-800 p-3 text-sm">
                      <div><strong>{mapped.name}</strong> — age: {mapped.age}</div>
                      <div className="text-xs text-slate-400">photo: {String(mapped.photo).slice(0,40)}</div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="mt-4">
              <button onClick={() => setShowDiff(s => !s)} className="rounded px-3 py-2 bg-slate-800">{showDiff ? 'Nascondi anteprima diff' : 'Mostra anteprima diff'}</button>
              {showDiff && (
                <div className="mt-4 space-y-3">
                  <div className="text-sm text-slate-300">Creerà: <strong className="text-slate-100">{importDiff.toCreate.length}</strong> — Aggiornerà: <strong className="text-slate-100">{importDiff.toUpdate.length}</strong></div>
                  <div className="grid gap-2 md:grid-cols-2">
                    <div className="rounded bg-slate-800 p-3">
                      <div className="text-sm font-semibold text-slate-200">Da creare</div>
                      <div className="mt-2 text-sm text-slate-300 space-y-1 max-h-40 overflow-auto">
                        {importDiff.toCreate.map(c => <div key={c.id}>{c.name} — {c.role} — age {c.age}</div>)}
                        {importDiff.toCreate.length===0 && <div className="text-slate-500">(nessuno)</div>}
                      </div>
                    </div>
                    <div className="rounded bg-slate-800 p-3">
                      <div className="text-sm font-semibold text-slate-200">Da aggiornare</div>
                      <div className="mt-2 text-sm text-slate-300 space-y-2 max-h-40 overflow-auto">
                        {importDiff.toUpdate.map((u: any, idx) => (
                          <div key={idx} className="rounded bg-slate-900 p-2">
                            <div className="text-sm font-medium text-slate-100">{(u.before as any).name} — id {(u.before as any).id}</div>
                            <div className="mt-1 grid grid-cols-2 gap-2 text-xs text-slate-300">
                              {Object.keys((u.after as any)).map((k) => {
                                // only show primitive fields and medical subfields
                                const beforeVal = (u.before as any)[k];
                                const afterVal = (u.after as any)[k];
                                if (typeof afterVal === 'object' && afterVal !== null) {
                                  return Object.keys(afterVal).map((sub: any) => (
                                    <div key={k+sub} className="flex justify-between"><span className="text-slate-400">{k}.{sub}</span><span className={String(((u.before as any)[k]||{})[sub]) !== String(((u.after as any)[k]||{})[sub]) ? 'text-amber-300' : 'text-slate-400'}>{String(((u.after as any)[k]||{})[sub])}</span></div>
                                  ));
                                }
                                if (typeof afterVal === 'string' || typeof afterVal === 'number' || typeof afterVal === 'boolean') {
                                  return <div key={k} className="flex justify-between"><span className="text-slate-400">{k}</span><span className={String(beforeVal) !== String(afterVal) ? 'text-amber-300' : 'text-slate-400'}>{String(afterVal)}</span></div>;
                                }
                                return null;
                              })}
                            </div>
                          </div>
                        ))}
                        {importDiff.toUpdate.length===0 && <div className="text-slate-500">(nessuno)</div>}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button onClick={() => setImportPreview(null)} className="rounded px-3 py-2 bg-slate-700">Annulla</button>
              <button onClick={applyImportMapping} className="rounded px-3 py-2 bg-cyan-500 text-slate-900">Applica import</button>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {list.map((a) => (
          <motion.div key={a.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-3xl border border-white/10 bg-slate-950/80 p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 overflow-hidden rounded-2xl bg-slate-800">
                {a.photo ? (
                  <img src={a.photo} alt={a.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">No photo</div>
                )}
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-100">{a.name}</div>
                <div className="text-xs text-slate-400">{a.role} • <Badge color={a.medical.readiness > 75 ? 'green' : a.medical.readiness > 45 ? 'cyan' : 'red'}>{a.medical.readiness}%</Badge></div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => startEdit(a)} className="text-sm text-cyan-300">Modifica</button>
              <button onClick={() => remove(a.id)} className="text-sm text-rose-400">Elimina</button>
            </div>
          </motion.div>
        ))}
      </div>

      {editing && (
        <div className="rounded-3xl border border-white/10 bg-[#08111E]/80 p-6">
          <h3 className="text-lg font-semibold text-slate-100">{isExistingAthlete ? "Modifica Atleta" : "Nuovo Atleta"}</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!form) return;
              const validated = validateForm(form);
              if (Object.keys(validated).length) { setErrors(validated); return; }

              const payload: Atleta = {
                id: Number(form.id) || Date.now(),
                name: String(form.name ?? "").trim(),
                age: Number(form.age || 18),
                photo: String(form.photo || ""),
                role: String(form.role || ""),
                status: (String(form.status || "optimal") as Atleta["status"]),
                acwr: Number(form.acwr || 1),
                hrvDrop: Number(form.hrvDrop || 0),
                nextSession: String(form.nextSession || ""),
                medical: { hrv: Number((form as any).medical?.hrv ?? (form as any).hrv ?? 60), asymmetries: [], readiness: Number((form as any).medical?.readiness ?? (form as any).readiness ?? 80), sleep: Number((form as any).medical?.sleep ?? (form as any).sleep ?? 7), stress: Number((form as any).medical?.stress ?? (form as any).stress ?? 20) },
                workload: [],
              };

              const exists = list.find((x) => x.id === payload.id);
              if (exists) update(payload.id, payload as Partial<Atleta>);
              else add(payload as Atleta);
              setEditing(null);
            }}
            className="mt-4 grid gap-3 sm:grid-cols-2"
          >
            <div className="sm:col-span-2 flex gap-2 items-center">
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={async (e) => {
                const f = e.currentTarget.files?.[0];
                if (!f) return;
                if (!['image/jpeg','image/png','image/webp'].includes(f.type)) { alert('Formato immagine non supportato'); return; }
                if (f.size > 2_000_000) { alert('File troppo grande (max 2MB)'); return; }
                const reader = new FileReader();
                reader.onload = async () => {
                  const dataUrl = String(reader.result || '');
                  const filename = `${Date.now()}-${f.name.replace(/[^a-z0-9.-]/gi,'')}`;
                  const fallbackPhoto = dataUrl;
                  try {
                    const token = window.localStorage.getItem('sportric_token');
                    const headers: Record<string,string> = { 'Content-Type': 'application/json' };
                    if (token) headers['Authorization'] = `Bearer ${token}`;
                    else headers['x-sportric-secret'] = (process.env.NEXT_PUBLIC_SPORTRIC_SECRET || 'dev-secret');
                    const res = await fetch('/api/upload', { method: 'POST', headers, body: JSON.stringify({ filename, data: dataUrl }) });
                    if (!res.ok) throw new Error('upload endpoint non disponibile');
                    const json = await res.json();
                    const photoUrl = json?.ok ? json.url : fallbackPhoto;
                    setForm((cur) => cur ? { ...cur, photo: photoUrl } : cur);
                    (e.currentTarget as HTMLInputElement).value = '';
                    if (!json?.ok) alert('Upload non disponibile: immagine salvata localmente');
                  } catch (err) {
                    setForm((cur) => cur ? { ...cur, photo: fallbackPhoto } : cur);
                    alert('Upload fallito: immagine salvata localmente');
                  }
                };
                reader.readAsDataURL(f);
              }} />
              <button type="button" onClick={() => fileRef.current?.click()} className="rounded-2xl px-3 py-2 bg-slate-800 text-sm">Carica immagine</button>
              <Tooltip text="Carica foto atleti (max 2MB). Se l'upload server non è disponibile verrà salvata localmente come immagine inline.">
                <span className="text-xs text-slate-400">(info)</span>
              </Tooltip>
              <button type="button" onClick={() => { const resetForm = editing ? { ...editing } : { ...empty }; setForm(resetForm); setErrors({}); }} className="ml-auto rounded-2xl px-3 py-2 bg-rose-700 text-sm">Ripristina form</button>
            </div>
            <input type="hidden" name="id" value={String(editing.id)} />
            <label className="block">
              <div className="text-sm text-slate-200">Nome</div>
              <input name="name" value={form?.name ?? ''} onChange={(e)=> setForm(f => ({ ...(f||{}), name: e.target.value }))} className="mt-1 w-full rounded-2xl bg-slate-900 px-3 py-2" />
              {errors.name && <div className="mt-1 text-xs text-rose-400">{errors.name}</div>}
            </label>
            <label className="block">
              <div className="text-sm text-slate-200">Ruolo</div>
              <input name="role" value={form?.role ?? ''} onChange={(e)=> setForm(f => ({ ...(f||{}), role: e.target.value }))} className="mt-1 w-full rounded-2xl bg-slate-900 px-3 py-2" />
            </label>
            <label className="block">
              <div className="text-sm text-slate-200">Età</div>
              <input name="age" type="number" value={String(form?.age ?? '')} onChange={(e)=> setForm(f => ({ ...(f||{}), age: Number(e.target.value) }))} className="mt-1 w-full rounded-2xl bg-slate-900 px-3 py-2" />
            </label>
            <label className="block">
              <div className="text-sm text-slate-200">Foto (URL)</div>
              <input name="photo" value={form?.photo ?? ''} onChange={(e)=> setForm(f => ({ ...(f||{}), photo: e.target.value }))} className="mt-1 w-full rounded-2xl bg-slate-900 px-3 py-2" />
            </label>
            <label className="block">
              <div className="flex items-center justify-between gap-2 text-sm text-slate-200">
                <span>ACWR</span>
                <span className="text-xs text-slate-500">⚡ Acute/Chronic Workload Ratio</span>
              </div>
              <input name="acwr" type="number" step="0.01" value={String(form?.acwr ?? '')} onChange={(e)=> setForm(f => ({ ...(f||{}), acwr: Number(e.target.value) }))} className="mt-1 w-full rounded-2xl bg-slate-900 px-3 py-2" />
              {errors.acwr && <div className="mt-1 text-xs text-rose-400">{errors.acwr}</div>}
            </label>
            <label className="block">
              <div className="flex items-center justify-between gap-2 text-sm text-slate-200">
                <span>HRV</span>
                <span className="text-xs text-slate-500">❤️ Variabilità battito cardiaco</span>
              </div>
              <input name="hrv" type="number" value={String(((form as any)?.medical?.hrv ?? (form as any)?.hrv) ?? '')} onChange={(e)=> setForm(f => ({ ...(f||{}), medical: { ...(f?.medical||{}), hrv: Number(e.target.value) } } as any))} className="mt-1 w-full rounded-2xl bg-slate-900 px-3 py-2" />
              {errors.hrv && <div className="mt-1 text-xs text-rose-400">{errors.hrv}</div>}
            </label>
            <label className="block">
              <div className="flex items-center justify-between gap-2 text-sm text-slate-200">
                <span>Readiness</span>
                <span className="text-xs text-slate-500">🧠 Indicatore di prontezza 0–100</span>
              </div>
               <input name="readiness" type="number" value={String(((form as any)?.medical?.readiness ?? (form as any)?.readiness) ?? '')} onChange={(e)=> setForm(f => ({ ...(f||{}), medical: { ...(f?.medical||{}), readiness: Number(e.target.value) } } as any))} className="mt-1 w-full rounded-2xl bg-slate-900 px-3 py-2" />
              {errors.readiness && <div className="mt-1 text-xs text-rose-400">{errors.readiness}</div>}
            </label>
            <div className="sm:col-span-2 flex gap-2 justify-end">
              <button type="button" onClick={() => setEditing(null)} className="rounded-2xl px-4 py-2 bg-slate-800">Annulla</button>
              <button type="submit" disabled={Object.keys(errors).length > 0} className={`rounded-2xl px-4 py-2 ${Object.keys(errors).length > 0 ? 'bg-slate-700 text-slate-400' : 'bg-cyan-500 text-slate-950'}`}>Salva</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
