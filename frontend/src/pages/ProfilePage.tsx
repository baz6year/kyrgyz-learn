import { useEffect, useState } from "react";
import { get, type Stats } from "../api";
import { AVATARS, KINDS, weakestPracticed, type FormStats, type Profile } from "../kinds";

type Props = {
  profile: Profile;
  setProfile: (p: Profile) => void;
  stats: FormStats;
  resetStats: () => void;
};

export default function ProfilePage({ profile, setProfile, stats, resetStats }: Props) {
  const [server, setServer] = useState<Stats | null>(null);
  const [sure, setSure] = useState(false);

  useEffect(() => { get<Stats>("/stats").then(setServer).catch(() => setServer(null)); }, []);

  const right = KINDS.reduce((n, k) => n + (stats[k.id]?.right ?? 0), 0);
  const total = KINDS.reduce((n, k) => n + (stats[k.id]?.total ?? 0), 0);
  const focus = weakestPracticed(stats);

  return (
    <section>
      <h2>Profile</h2>
      <p className="lead">No login yet: your profile and exercise results stay in this browser.</p>

      <div className="panel profile">
        <div className="avatar">{profile.avatar}</div>
        <div className="grow">
          <label className="field">Name
            <input value={profile.name} maxLength={30}
                   onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
          </label>
          <div className="chips">
            {AVATARS.map((a) => (
              <button key={a} className={`chip key ${profile.avatar === a ? "on" : ""}`}
                      onClick={() => setProfile({ ...profile, avatar: a })}>{a}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="tiles">
        <div className="tile"><b>{server ? `${server.started}/${server.total}` : "…"}</b><span>words started</span></div>
        <div className="tile"><b>{server ? server.due_today : "…"}</b><span>due today</span></div>
        <div className="tile"><b>{total ? `${Math.round((right / total) * 100)}%` : "–"}</b><span>form accuracy</span></div>
        <div className="tile"><b>{total}</b><span>answers given</span></div>
      </div>

      <div className="panel">
        <h3>Accuracy by form</h3>
        {KINDS.map((k) => {
          const s = stats[k.id];
          const pct = s && s.total ? Math.round((s.right / s.total) * 100) : 0;
          return (
            <div key={k.id} className="barrow">
              <span>{k.label}</span>
              <div className="bar"><div style={{ width: `${pct}%` }} /></div>
              <span className="muted">{s?.total ? `${pct}% (${s.right}/${s.total})` : "not practised"}</span>
            </div>
          );
        })}
        {focus && (
          <p className="tip">🌼 Focus on: <b>{KINDS.find((k) => k.id === focus)?.label}</b>. Try “Smart pick” in Tasks.</p>
        )}
        {!sure
          ? <button className="btn ghost" onClick={() => setSure(true)}>Reset exercise results</button>
          : <button className="btn danger" onClick={() => { resetStats(); setSure(false); }}>Tap again to confirm</button>}
      </div>
    </section>
  );
}
