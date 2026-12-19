"use client";

import { useCallback, useEffect, useState } from "react";

export type Lang = "en" | "kn";
const KEY = "ask-bengaluru:lang";

// The answer language, remembered across refreshes.
export function useLang(): readonly [Lang, (l: Lang) => void] {
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (window.localStorage.getItem(KEY) === "kn") setLang("kn");
    } catch {}
  }, []);
  const choose = useCallback((l: Lang) => {
    setLang(l);
    try {
      window.localStorage.setItem(KEY, l);
    } catch {}
  }, []);
  return [lang, choose] as const;
}
