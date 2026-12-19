"use client";

import { defineComponent } from "@openuidev/react-lang";
import { track } from "@/lib/track";
import { useState } from "react";
import { z } from "zod";

function NoteDraftView({ subject, body, to }: { subject: string; body: string; to?: string | null }) {
  const [text, setText] = useState(body ?? "");
  const [copied, setCopied] = useState(false);
  const btn: React.CSSProperties = {
    border: 0,
    borderRadius: 999,
    padding: "8px 16px",
    fontSize: 14,
    fontWeight: 650,
    cursor: "pointer",
  };
  const mailto = `mailto:${to && /^[^@\s]+@[^@\s]+$/.test(to) ? to : ""}?subject=${encodeURIComponent(
    subject ?? "",
  )}&body=${encodeURIComponent(text)}`;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%" }}>
      <div style={{ fontSize: 13, opacity: 0.7 }}>
        <b>Subject:</b> {subject}
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={Math.min(18, Math.max(8, text.split("\n").length + 1))}
        style={{
          width: "100%",
          borderRadius: 14,
          padding: 14,
          fontSize: 14,
          lineHeight: 1.5,
          font: "inherit",
          color: "inherit",
          background: "transparent",
          border: "1px solid rgba(127,127,127,.35)",
          resize: "vertical",
        }}
      />
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button
          type="button"
          style={{ ...btn, background: "#DD3333", color: "#fff" }}
          onClick={() => {
            track("note_copied");
            void navigator.clipboard?.writeText(`${subject}\n\n${text}`).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            });
          }}
        >
          {copied ? "Copied" : "Copy note"}
        </button>
        <a href={mailto} onClick={() => track("note_email_opened")} style={{ ...btn, background: "rgba(127,127,127,.15)", color: "inherit", textDecoration: "none" }}>
          Open in email
        </a>
      </div>
      <div style={{ fontSize: 12, opacity: 0.6 }}>
        Edit it, then send it yourself. Nothing is sent from here.
      </div>
    </div>
  );
}

export const NoteDraft = defineComponent({
  name: "NoteDraft",
  description:
    "An editable draft note the user can copy or open in their email app. Nothing is sent automatically. subject is one line. body is the full plain-text note with line breaks. to is an email address only if the user gave one.",
  props: z.object({
    subject: z.string(),
    body: z.string(),
    to: z.string().optional(),
  }),
  component: ({ props }) => <NoteDraftView subject={props.subject} body={props.body} to={props.to} />,
});
