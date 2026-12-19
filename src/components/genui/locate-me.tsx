"use client";

import { track } from "@/lib/track";
import { defineComponent, useTriggerAction } from "@openuidev/react-lang";
import { useState } from "react";
import { z } from "zod";

function LocateMeView({ label }: { label?: string | null }) {
  const trigger = useTriggerAction();
  const [state, setState] = useState<"idle" | "busy" | "denied">("idle");

  function locate() {
    if (!navigator.geolocation) return setState("denied");
    setState("busy");
    track("locate_me");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // About 100 m precision is plenty to find a ward.
        const lat = pos.coords.latitude.toFixed(3);
        const lng = pos.coords.longitude.toFixed(3);
        setState("idle");
        void trigger(`How is my ward doing? My location is ${lat}, ${lng}.`);
      },
      () => setState("denied"),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-start" }}>
      <button
        type="button"
        onClick={locate}
        disabled={state === "busy"}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          border: 0,
          borderRadius: 999,
          padding: "10px 18px",
          fontSize: 15,
          fontWeight: 650,
          background: "#DD3333",
          color: "#fff",
          cursor: state === "busy" ? "wait" : "pointer",
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z" />
          <circle cx="12" cy="9.5" r="2.5" />
        </svg>
        {state === "busy" ? "Finding you…" : label || "Use my location"}
      </button>
      {state === "denied" && (
        <span style={{ fontSize: 12, opacity: 0.7 }}>
          Location is off. Type your area or ward name instead.
        </span>
      )}
    </div>
  );
}

export const LocateMe = defineComponent({
  name: "LocateMe",
  description:
    "A 'Use my location' button. On tap it asks the browser for the user's location and sends it as their next message, so you can call ward_at_location. Use when the user asks about 'my ward', 'near me' or 'where I live' without naming a ward. label is optional button text.",
  props: z.object({ label: z.string().optional() }),
  component: ({ props }) => <LocateMeView label={props.label} />,
});
