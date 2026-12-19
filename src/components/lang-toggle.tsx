"use client";

import type { Lang } from "@/hooks/use-lang";
import { track } from "@/lib/track";

// EN / ಕನ್ನಡ switch for the answer language.
export function LangToggle({ lang, onChange }: { lang: Lang; onChange: (l: Lang) => void }) {
  const btn = (l: Lang, text: string) => (
    <button
      type="button"
      onClick={() => {
        if (l !== lang) track(l === "kn" ? "lang_kannada" : "lang_english");
        onChange(l);
      }}
      aria-pressed={lang === l}
      style={{
        border: 0,
        borderRadius: 999,
        padding: "4px 10px",
        fontSize: 13,
        fontWeight: 600,
        cursor: "pointer",
        background: lang === l ? "#DD3333" : "transparent",
        color: lang === l ? "#fff" : "inherit",
      }}
    >
      {text}
    </button>
  );
  return (
    <div
      role="group"
      aria-label="Answer language"
      style={{
        display: "inline-flex",
        gap: 2,
        padding: 2,
        borderRadius: 999,
        border: "1px solid rgba(127,127,127,.3)",
      }}
    >
      {btn("en", "EN")}
      {btn("kn", "ಕನ್ನಡ")}
    </div>
  );
}
