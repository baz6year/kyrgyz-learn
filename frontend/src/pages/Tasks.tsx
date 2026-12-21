import { useState } from "react";
import type { FormStats } from "../kinds";
import Exercises from "./Exercises";
import Flashcards from "./Flashcards";

type Props = { stats: FormStats; onResult: (kind: string, correct: boolean) => void };

export default function Tasks({ stats, onResult }: Props) {
  const [mode, setMode] = useState<"cards" | "forms">("cards");
  return (
    <section>
      <h2>Tasks</h2>
      <div className="seg">
        <button className={mode === "cards" ? "on" : ""} onClick={() => setMode("cards")}>Flashcards</button>
        <button className={mode === "forms" ? "on" : ""} onClick={() => setMode("forms")}>Word forms</button>
      </div>
      {mode === "cards" ? <Flashcards stats={stats} onResult={onResult} /> : <Exercises stats={stats} onResult={onResult} />}
    </section>
  );
}
