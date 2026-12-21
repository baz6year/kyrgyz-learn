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

type FormResult = {
  correct: boolean;
  almost: boolean;
  expected: string;
  stem: string;
  suffix: string;
};
type Exercise = { kind: string; label: string; word: string; meaning: string };

const KINDS = [
  { id: "plural", label: "Plural" },
  { id: "dative", label: "Dative" },
  { id: "locative", label: "Locative" },
  { id: "ablative", label: "Ablative" },
  { id: "genitive", label: "Genitive" },
  { id: "accusative", label: "Accusative" },
];

const SPECIAL = ["ө", "ү", "ң"];

function FormExercise() {
  const [kind, setKind] = useState("plural");
  const [ex, setEx] = useState<Exercise | null>(null);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<FormResult | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const inputRef = useRef<HTMLInputElement>(null);

  async function load() {
    setResult(null);
    setAnswer("");
    setEx(await fetch(`${API}/exercises/form?kind=${kind}`).then((r) => r.json()));
    inputRef.current?.focus();
  }
  useEffect(() => { load(); }, [kind]);

  async function check() {
    if (!ex || !answer.trim()) return;
    const r: FormResult = await fetch(`${API}/exercises/form/check`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, word: ex.word, answer }),
    }).then((x) => x.json());
    setResult(r);
    setScore((s) => ({ right: s.right + (r.correct ? 1 : 0), total: s.total + 1 }));
  }

  function insert(ch: string) {
    setAnswer((a) => a + ch);
    inputRef.current?.focus();
  }

  return (
    <div>
      <div className="row kinds">
        {KINDS.map((k) => (
          <button key={k.id} className={kind === k.id ? "on" : ""} onClick={() => setKind(k.id)}>
            {k.label}
          </button>
        ))}
      </div>
      {!ex ? <p>Loading…</p> : (
        <div className="card">
          <p className="muted">Write the {ex.label} form · score {score.right}/{score.total}</p>
          <div className="word">{ex.word}</div>
          <p className="muted">{ex.meaning}</p>
          <input
            ref={inputRef}
            value={answer}
            disabled={!!result}
            onChange={(ev) => setAnswer(ev.target.value)}
            onKeyDown={(ev) => { if (ev.key === "Enter") (result ? load() : check()); }}
            placeholder="type your answer"
            autoFocus
          />
          {!result && (
            <div className="row keys">
              {SPECIAL.map((ch) => <button key={ch} onClick={() => insert(ch)}>{ch}</button>)}
            </div>
          )}
          <div className="row">
            {!result && <button className="on" onClick={check}>Check</button>}
            {result && <button className="on" onClick={load}>Next</button>}
          </div>
          {result && (
            <div className={`feedback ${result.correct ? "ok" : result.almost ? "warn" : "bad"}`}>
              <p className="verdict">
                {result.correct ? "Correct!" : result.almost
                  ? "Almost! Check the special letters ө ү ң."
                  : "Not quite."}
              </p>
              <p className="form">{result.stem} + <b>{result.suffix}</b> = <b>{result.expected}</b></p>
            </div>
          )}
        </div>
      )}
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
