export const API = "http://localhost:8000";

export async function get<T>(path: string): Promise<T> {
  const r = await fetch(API + path);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

export async function post<T>(path: string, body: unknown): Promise<T> {
  const r = await fetch(API + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

export type Word = {
  id: number; kg: string; ru: string; en: string; rank: number;
  status: "new" | "learning" | "due";
};
export type Stats = { total: number; started: number; due_today: number };
