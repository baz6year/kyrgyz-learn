import { useEffect, useMemo, useState } from "react";
import { get, type Word } from "../api";

type Detail = { word: string; forms: { kind: string; label: string; form: string }[] };
const FILTERS = ["all", "new", "learning", "due"] as const;
type Filter = (typeof FILTERS)[number];

export default function Words() {
  const [words, setWords] = useState<Word[] | null>(null);
  const [error, setError] = useState(false);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<Word | null>(null);
  const [detail, setDetail] = useState<Detail | null>(null);

  useEffect(() => {
    get<Word[]>("/words").then(setWords).catch(() => setError(true));
  }, []);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (words ?? []).filter(
      (w) =>
        (filter === "all" || w.status === filter) &&
        (!s || [w.kg, w.ru, w.en].some((t) => t.toLowerCase().includes(s))),
    );
  }, [words, q, filter]);

  function show(w: Word) {
    setOpen(w);
    setDetail(null);
    get<Detail>(`/words/${w.id}/forms`).then(setDetail).catch(() => setDetail(null));
  }

  if (error) return <p className="notice">Cannot reach the server. Is the backend running?</p>;
  if (!words) return <p className="notice">Loading…</p>;

  return (
    <section>
      <h2>Words</h2>
      <p className="lead">{words.length} words. Tap a word to see all its forms.</p>
      <div className="toolbar">
        <input className="search" placeholder="Search in Kyrgyz, Russian or English"
               value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="chips">
          {FILTERS.map((f) => (
            <button key={f} className={`chip ${filter === f ? "on" : ""}`} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
      </div>
      <div className="grid">
        {shown.map((w) => (
          <button key={w.id} className="wordcard" onClick={() => show(w)}>
            <span className="kg">{w.kg}</span>
            <span className="tr">{w.ru}</span>
            <span className="tr en">{w.en}</span>
            <span className={`badge ${w.status}`}>{w.status}</span>
          </button>
        ))}
        {shown.length === 0 && <p className="notice">No words found.</p>}
      </div>

      {open && (
        <div className="overlay" onClick={() => setOpen(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="close" onClick={() => setOpen(null)} aria-label="Close">×</button>
            <h3 className="kg">{open.kg}</h3>
            <p className="tr">{open.ru} · {open.en}</p>
            {!detail ? <p>Loading…</p> : (
              <table className="forms">
                <tbody>
                  {detail.forms.map((f) => (
                    <tr key={f.kind}><th>{f.label}</th><td>{f.form}</td></tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
