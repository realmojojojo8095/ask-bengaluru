"use client";

import Clarity from "@microsoft/clarity";
import { track as vercelTrack } from "@vercel/analytics";

// NammaKasa's Clarity project. Ask Bengaluru sessions carry the tag
// app=ask-blr so they can be filtered apart from the main site.
export const CLARITY_ID = "xgqkfjnv40";
const LIVE_HOSTS = ["ask-blr.nammakasa.in", "ask-bengaluru.vercel.app"];

export function isLive(): boolean {
  return typeof window !== "undefined" && LIVE_HOSTS.includes(window.location.hostname);
}

let started = false;
export function startAnalytics() {
  if (started || !isLive()) return;
  started = true;
  Clarity.init(CLARITY_ID);
  Clarity.setTag("app", "ask-blr");
}

/** One named event to Clarity and Vercel Web Analytics. Never throws. */
export function track(name: string, data?: Record<string, string | number>) {
  if (!isLive()) return;
  try {
    Clarity.event(name);
    vercelTrack(name, data);
  } catch {}
}
