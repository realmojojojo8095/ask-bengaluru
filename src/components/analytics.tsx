"use client";

import { startAnalytics, track } from "@/lib/track";
import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { useEffect } from "react";

const STARTER = '[class*="openui-agent-conversation-starter-item"]';
const FOLLOW_UP = ".openui-agent-thread-message-assistant__content button";

/**
 * Loads Clarity and Vercel Web Analytics on the live hosts, and tracks taps
 * on starters and on buttons inside answers (follow-ups) by delegation.
 */
export function Analytics() {
  useEffect(() => {
    startAnalytics();
    const onClick = (e: MouseEvent) => {
      const el = e.target as Element | null;
      if (!el?.closest) return;
      if (el.closest(STARTER)) track("starter_tapped");
      else if (el.closest(FOLLOW_UP)) track("answer_button_tapped");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return <VercelAnalytics />;
}
