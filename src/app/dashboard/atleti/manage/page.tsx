"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AthleteEditor from "@/components/AthleteEditor";
import { isAuthenticated } from "@/lib/auth";

export default function ManageAthletes() {
  const router = useRouter();
  useEffect(() => { if (!isAuthenticated()) router.replace("/"); }, [router]);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] p-6">
        <h1 className="text-2xl font-semibold text-[color:var(--text)]">Gestione Atleti</h1>
        <p className="text-[color:var(--muted)] mt-2">Aggiungi, modifica o esporta atleti. Le modifiche vengono salvate localmente nel browser.</p>
      </div>

      <AthleteEditor />
    </div>
  );
}
