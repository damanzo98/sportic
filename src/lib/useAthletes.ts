"use client";

import { useEffect, useState } from "react";
import { athletes as defaultAthletes } from "./data";
import type { Atleta } from "./data";
import { getUserStorageKey } from "./auth";

// Note: storage key is per-user, derived from the current auth token.

function readStored(): Atleta[] | null {
  if (typeof window === "undefined") return null;
  try {
    const key = getUserStorageKey();
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as Atleta[];
  } catch (e) {
    return null;
  }
}

function writeStored(list: Atleta[]) {
  if (typeof window === "undefined") return;
  const key = getUserStorageKey();
  window.localStorage.setItem(key, JSON.stringify(list));
}

export function useAthletes() {
  const [list, setList] = useState<Atleta[]>(() => {
    const stored = readStored();
    // Per-user: if no stored data, start from empty (each user inserts their own stats)
    return stored ?? [];
  });

  useEffect(() => {
    writeStored(list);
  }, [list]);

  const add = (a: Atleta) => setList((prev) => [a, ...prev]);
  const update = (id: number, patch: Partial<Atleta>) => setList((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const remove = (id: number) => setList((prev) => prev.filter((p) => p.id !== id));

  const reset = () => {
    setList([]);
  };

  return { list, setList, add, update, remove, reset } as const;
}
