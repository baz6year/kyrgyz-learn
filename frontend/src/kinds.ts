import { useEffect, useState } from "react";

export const KINDS = [
  { id: "plural", label: "Plural" },
  { id: "dative", label: "Dative" },
  { id: "locative", label: "Locative" },
  { id: "ablative", label: "Ablative" },
  { id: "genitive", label: "Genitive" },
  { id: "accusative", label: "Accusative" },
];

export type FormStats = Record<string, { right: number; total: number }>;
export type Profile = { name: string; avatar: string };

export const AVATARS = ["🌿", "🌼", "🏔️", "🐎", "🦅", "🍃"];

/** The form practised least successfully; forms never practised come first. */
export function weakest(stats: FormStats): string {
  let best = KINDS[0].id;
  let bestScore = Infinity;
  for (const k of KINDS) {
    const s = stats[k.id];
    const score = s && s.total > 0 ? s.right / s.total : -1;
    if (score < bestScore) { bestScore = score; best = k.id; }
  }
  return best;
}

/** Weakest among forms that were actually practised, or null. */
export function weakestPracticed(stats: FormStats): string | null {
  let best: string | null = null;
  let bestScore = Infinity;
  for (const k of KINDS) {
    const s = stats[k.id];
    if (!s || s.total === 0) continue;
    const score = s.right / s.total;
    if (score < bestScore) { bestScore = score; best = k.id; }
  }
  return best;
}

export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
  }, [key, value]);
  return [value, setValue] as const;
}
