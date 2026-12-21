import "./App.css";
import { useState } from "react";
import { useStored, type FormStats, type Profile } from "./kinds";
import ProfilePage from "./pages/ProfilePage";
import Rules from "./pages/Rules";
import Tasks from "./pages/Tasks";
import Words from "./pages/Words";

const TABS = [
  { id: "words", label: "Words" },
  { id: "rules", label: "Rules" },
  { id: "tasks", label: "Tasks" },
  { id: "profile", label: "Profile" },
] as const;
type Tab = (typeof TABS)[number]["id"];

export default function App() {
  const [tab, setTab] = useState<Tab>("words");
  const [profile, setProfile] = useStored<Profile>("kl_profile", { name: "Learner", avatar: "🌿" });
  const [stats, setStats] = useStored<FormStats>("kl_stats", {});

  function onResult(kind: string, correct: boolean) {
    setStats((prev) => {
      const old = prev[kind] ?? { right: 0, total: 0 };
      return { ...prev, [kind]: { right: old.right + (correct ? 1 : 0), total: old.total + 1 } };
    });
  }
  return (
    <div className="app">
      <header className="top">
        <svg className="hills" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true">
          <circle cx="500" cy="38" r="22" fill="#f2c641" />
          <path d="M0 120 L0 80 L90 30 L150 70 L230 20 L320 75 L400 45 L480 85 L600 50 L600 120Z" fill="#4a7c4a" opacity=".55" />
          <path d="M0 120 L0 98 L110 62 L190 95 L290 58 L390 98 L500 70 L600 100 L600 120Z" fill="#2e5a3a" />
        </svg>
        <div className="brand">
          <h1>Kyrgyz Learn</h1>
          <p>Words and word forms, step by step</p>
        </div>
        <div className="who">{profile.avatar} {profile.name}</div>
      </header>
      <nav className="tabs">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? "on" : ""} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </nav>
      <main>
        {tab === "words" && <Words />}
        {tab === "rules" && <Rules />}
        {tab === "tasks" && <Tasks stats={stats} onResult={onResult} />}
        {tab === "profile" && (
          <ProfilePage profile={profile} setProfile={setProfile} stats={stats} resetStats={() => setStats({})} />
        )}
      </main>
      <footer className="foot">MVP · diploma project · rules are simplified and under verification</footer>
    </div>
  );
}
