import { useEffect, useRef, useState } from "react";
import { get, post } from "../api";
import { KINDS, weakest, type FormStats } from "../kinds";

type Exercise = { kind: string; label: string; word: string; meaning: string };
type FormResult = { correct: boolean; almost: boolean; expected: string; stem: string; suffix: string };

const SPECIAL = ["ө", "ү", "ң"];

type Props = {
  stats: FormStats;
  onResult: (kind: string, correct: boolean) => void;
};

export default function Exercises({ stats, onResult }: Props) {
  const [kind, setKind] = useState("plural");
  const [smart, setSmart] = useState(false);
  const [ex, setEx] = useState<Exercise | null>(null);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<FormResult | null>(null);
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function load(k: string) {
    setResult(null);
    setAnswer("");
    try {
      setEx(await get<Exercise>(`/exercises/form?kind=${k}`));
      inputRef.current?.focus();
    } catch {
      setError(true);
    }
  }
  useEffect(() => { load(kind); }, []);

  function choose(k: string) { setKind(k); load(k); }
  function next() {
    const k = smart ? weakest(stats) : kind;
    setKind(k);
    load(k);
  }

  async function check() {
    if (!ex || !answer.trim()) return;
    const r = await post<FormResult>("/exercises/form/check", { kind, word: ex.word, answer });
    setResult(r);
    onResult(kind, r.correct);
  }

  if (error) return <p className="notice">Cannot reach the server. Is the backend running?</p>;

  return (
    <div>
      <div className="chips center">
        {KINDS.map((k) => (
          <button key={k.id} className={`chip ${kind === k.id ? "on" : ""}`} onClick={() => choose(k.id)}>
            {k.label}
          </button>
        ))}
      </div>
      <label className="smart">
        <input type="checkbox" checked={smart} onChange={(e) => setSmart(e.target.checked)} />
        Smart pick: practise the form I get wrong most often
      </label>

      {!ex ? <p className="notice">Loading…</p> : (
        <div className="flash">
          <p className="muted">Write the <b>{ex.label}</b> form</p>
          <div className="kg big">{ex.word}</div>
          <p className="muted">{ex.meaning}</p>
          <input
            ref={inputRef}
            className="answerbox"
            value={answer}
            disabled={!!result}
            onChange={(e) => setAnswer(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { if (result) next(); else check(); } }}
            placeholder="type your answer"
            autoFocus
          />
          {!result && (
            <div className="chips center">
              {SPECIAL.map((ch) => (
                <button key={ch} className="chip key" onClick={() => { setAnswer((a) => a + ch); inputRef.current?.focus(); }}>
                  {ch}
                </button>
              ))}
            </div>
          )}
          <div className="grades">
            {!result && <button className="btn primary" onClick={check}>Check</button>}
            {result && <button className="btn primary" onClick={next}>Next</button>}
          </div>
          {result && (
            <div className={`feedback ${result.correct ? "ok" : result.almost ? "warn" : "bad"}`}>
              <p className="verdict">
                {result.correct ? "Correct! 🌼" : result.almost ? "Almost! Check the special letters ө ү ң." : "Not quite."}
              </p>
              <p className="formline">{result.stem} + <b>{result.suffix}</b> = <b>{result.expected}</b></p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
