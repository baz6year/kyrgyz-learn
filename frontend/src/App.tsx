import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:8000";

type Card = { id: number; kg: string; ru: string; en: string; is_new?: boolean; done?: boolean };
type Stats = { total: number; started: number; due_today: number };

const GRADES = [
  { label: "Again", quality: 1 },
  { label: "Hard", quality: 3 },
  { label: "Good", quality: 4 },
  { label: "Easy", quality: 5 },
];

function Flashcards() {
  const [card, setCard] = useState<Card | null>(null);
  const [shown, setShown] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);
  const [note, setNote] = useState("");

  async function load() {
    setShown(false);
    const [c, s] = await Promise.all([
      fetch(`${API}/cards/next`).then((r) => r.json()),
      fetch(`${API}/stats`).then((r) => r.json()),
    ]);
    setCard(c);
    setStats(s);
  }
  useEffect(() => { load(); }, []);

  async function grade(quality: number) {
    if (!card) return;
    const r = await fetch(`${API}/cards/${card.id}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quality }),
    }).then((x) => x.json());
    setNote(`Next review in ${r.interval_days} day(s)`);
    load();
  }

  if (!card) return <p>Loading…</p>;
  if (card.done) return <p>All cards reviewed for now. Come back later!</p>;
  return (
    <div>
      {stats && <p className="muted">{stats.started}/{stats.total} started · {stats.due_today} due today</p>}
      <div className="card">
        <div className="word">{card.kg}</div>
        {shown ? <div className="answer">{card.ru} · {card.en}</div>
               : <button onClick={() => setShown(true)}>Show answer</button>}
      </div>
      {shown && <div className="row">{GRADES.map((g) => (
        <button key={g.label} onClick={() => grade(g.quality)}>{g.label}</button>))}</div>}
      {note && <p className="muted">{note}</p>}
    </div>
  );
}

function PluralExercise() {
  const [ex, setEx] = useState<{ word: string; meaning: string } | null>(null);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<{ correct: boolean; expected: string } | null>(null);

  async function load() {
    setResult(null);
    setAnswer("");
    setEx(await fetch(`${API}/exercises/plural`).then((r) => r.json()));
  }
  useEffect(() => { load(); }, []);

  async function check() {
    if (!ex) return;
    setResult(await fetch(`${API}/exercises/plural/check`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ word: ex.word, answer }),
    }).then((r) => r.json()));
  }

  if (!ex) return <p>Loading…</p>;
  return (
    <div className="card">
      <p className="muted">Write the plural form</p>
      <div className="word">{ex.word}</div>
      <p className="muted">{ex.meaning}</p>
      <input value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="…" />
      <div className="row"><button onClick={check}>Check</button><button onClick={load}>Next</button></div>
      {result && <p className={result.correct ? "ok" : "bad"}>
        {result.correct ? "Correct!" : `Not quite. Expected: ${result.expected}`}</p>}
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState<"cards" | "plural">("cards");
  return (
    <main>
      <h1>Kyrgyz Learn</h1>
      <div className="row">
        <button className={tab === "cards" ? "on" : ""} onClick={() => setTab("cards")}>Flashcards</button>
        <button className={tab === "plural" ? "on" : ""} onClick={() => setTab("plural")}>Plural exercise</button>
      </div>
      {tab === "cards" ? <Flashcards /> : <PluralExercise />}
    </main>
  );
}
