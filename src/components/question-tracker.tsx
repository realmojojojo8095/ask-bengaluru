"use client";

import { track } from "@/lib/track";
import { useThread } from "@openuidev/react-ui";
import { useEffect } from "react";

// Mounted from both headers; the shared id keeps each question counted once.
let lastSeen: string | null = null;

/** Sends "question_asked" whenever a new user message streams in. */
export function QuestionTracker({ lang }: { lang: string }) {
  const messages = useThread((s) => s.messages);
  const isRunning = useThread((s) => s.isRunning);
  useEffect(() => {
    if (!isRunning) return;
    const last = [...messages].reverse().find((m) => m.role === "user");
    if (!last || last.id === lastSeen) return;
    lastSeen = last.id;
    track("question_asked", { lang });
  }, [messages, isRunning, lang]);
  return null;
}
