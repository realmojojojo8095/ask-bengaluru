"use client";

import type { Lang } from "@/hooks/use-lang";
import { track } from "@/lib/track";
import { useThread } from "@openuidev/react-ui";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const BAR = ".openui-agent-thread-composer__action-bar, .openui-agent-desktop-welcome-composer__action-bar";

// Finds the composer's action bar (next to the send button) and keeps a slot in it.
// The mic is mounted from both headers; only one instance may claim the slot.
let nextId = 0;
function useComposerSlot(): HTMLElement | null {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const id = String(++nextId);
    const place = () => {
      // Both composers can be in the page; use the one that is showing.
      const bar = [...document.querySelectorAll<HTMLElement>(BAR)].find((b) => b.getClientRects().length > 0);
      if (!bar) return setSlot(null);
      let host = bar.querySelector<HTMLElement>(":scope > .ab-voice-slot");
      if (!host) {
        host = document.createElement("span");
        host.className = "ab-voice-slot";
        bar.insertBefore(host, bar.firstChild);
      }
      if (!host.dataset.owner) host.dataset.owner = id;
      const mine = host.dataset.owner === id ? host : null;
      setSlot((prev) => (prev === mine ? prev : mine));
    };
    place();
    const mo = new MutationObserver(place);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      document.querySelectorAll<HTMLElement>(".ab-voice-slot").forEach((h) => {
        if (h.dataset.owner === id) delete h.dataset.owner;
      });
    };
  }, []);
  return slot;
}

// The browser's built-in speech recognition (Chrome, Edge, Safari). Free, no key.
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type RecognitionCtor = new () => Recognition;

function getRecognition(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const TEXT = {
  en: { listen: "Ask by voice", stop: "Stop listening", hint: "Listening…", denied: "Allow the microphone to ask by voice." },
  kn: { listen: "ಧ್ವನಿಯಲ್ಲಿ ಕೇಳಿ", stop: "ನಿಲ್ಲಿಸಿ", hint: "ಕೇಳುತ್ತಿದೆ…", denied: "ಧ್ವನಿಯಲ್ಲಿ ಕೇಳಲು ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿಸಿ." },
};

/**
 * A floating mic button. Speak a question in English or Kannada (follows the
 * language toggle); when you stop talking it is sent as your message.
 */
export function VoiceButton({ lang }: { lang: Lang }) {
  const processMessage = useThread((s) => s.processMessage);
  const isRunning = useThread((s) => s.isRunning);
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [error, setError] = useState("");
  const rec = useRef<Recognition | null>(null);
  const finalText = useRef("");
  const slot = useComposerSlot();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupported(getRecognition() !== null);
    return () => rec.current?.abort();
  }, []);

  if (!supported || !slot) return null;
  const t = TEXT[lang];

  function start() {
    const Ctor = getRecognition();
    if (!Ctor) return;
    const r = new Ctor();
    r.lang = lang === "kn" ? "kn-IN" : "en-IN";
    r.interimResults = true;
    r.continuous = false;
    finalText.current = "";
    setHeard("");
    setError("");
    r.onresult = (e) => {
      let text = "";
      let final = "";
      for (let i = 0; i < e.results.length; i++) {
        const piece = e.results[i][0].transcript;
        text += piece;
        if (e.results[i].isFinal) final += piece;
      }
      setHeard(text);
      if (final) finalText.current = final;
    };
    r.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") setError(t.denied);
    };
    r.onend = () => {
      setListening(false);
      rec.current = null;
      const q = finalText.current.trim();
      if (q) {
        const sentence = q.charAt(0).toUpperCase() + q.slice(1);
        track("mic_question_sent");
        void processMessage({ role: "user", content: sentence });
      }
      setTimeout(() => setHeard(""), 1200);
    };
    rec.current = r;
    track("mic_started");
    r.start();
    setListening(true);
  }

  function toggle() {
    if (listening) rec.current?.stop();
    else start();
  }

  const bubble = error || (listening ? heard || t.hint : heard);

  return createPortal(
    <div className="ab-voice">
      {bubble && <div className="ab-voice__bubble">{bubble}</div>}
      <button
        type="button"
        className={`ab-voice__btn${listening ? " is-listening" : ""}`}
        onClick={toggle}
        disabled={isRunning && !listening}
        aria-label={listening ? t.stop : t.listen}
        title={listening ? t.stop : t.listen}
      >
        {listening ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <rect x="6" y="6" width="12" height="12" rx="2" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <rect x="9" y="2" width="6" height="12" rx="3" />
            <path d="M5 10a7 7 0 0 0 14 0" />
            <path d="M12 17v5" />
          </svg>
        )}
      </button>
    </div>,
    slot,
  );
}
