import { useEffect, useState } from "react";
import { get } from "../api";

type Rules = {
  harmony: { title: string; summary: string; consonants: string;
             tables: { name: string; rows: string[][] }[] };
  forms: { kind: string; label: string; question: string; points: string[];
           examples: { word: string; form: string }[] }[];
  limits: string[];
};

export default function RulesPage() {
  const [rules, setRules] = useState<Rules | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    get<Rules>("/rules").then(setRules).catch(() => setError(true));
  }, []);

  if (error) return <p className="notice">Cannot reach the server. Is the backend running?</p>;
  if (!rules) return <p className="notice">Loading…</p>;

  return (
    <section>
      <h2>Rules</h2>
      <p className="lead">How a suffix is chosen. The examples are produced by the same code as the exercises.</p>

      <div className="panel sun">
        <h3>{rules.harmony.title}</h3>
        <p>{rules.harmony.summary}</p>
        <div className="tables">
          {rules.harmony.tables.map((t) => (
            <div key={t.name}>
              <h4>{t.name}</h4>
              <table className="forms">
                <thead><tr><th>Last vowel of the word</th><th>Suffix vowel</th></tr></thead>
                <tbody>{t.rows.map((r) => <tr key={r[0]}><td>{r[0]}</td><td><b>{r[1]}</b></td></tr>)}</tbody>
              </table>
            </div>
          ))}
        </div>
        <p className="muted">{rules.harmony.consonants}</p>
      </div>

      <div className="cols">
        {rules.forms.map((f) => (
          <article key={f.kind} className="panel">
            <h3>{f.label}</h3>
            <p className="muted">{f.question}</p>
            <ul>{f.points.map((p) => <li key={p}>{p}</li>)}</ul>
            <div className="chips">
              {f.examples.map((e) => (
                <span key={e.word} className="example">{e.word} → <b>{e.form}</b></span>
              ))}
            </div>
          </article>
        ))}
      </div>

      <div className="panel warn">
        <h3>Known limits</h3>
        <ul>{rules.limits.map((l) => <li key={l}>{l}</li>)}</ul>
      </div>
    </section>
  );
}
