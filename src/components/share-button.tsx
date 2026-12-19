"use client";

import { toPng } from "html-to-image";
import { useState } from "react";
import { track } from "@/lib/track";

const ANSWER = ".openui-agent-thread-message-assistant__content";
const QUESTION = ".openui-agent-thread-message-user__content";

/**
 * Saves the latest answer as a branded image: NK header with the question, the
 * answer as rendered, and a footer with the link. Shares it where the browser
 * can (phones), otherwise downloads the PNG.
 */
export function ShareButton({ label = "Share" }: { label?: string }) {
  const [busy, setBusy] = useState(false);

  async function share() {
    const answers = document.querySelectorAll<HTMLElement>(ANSWER);
    const answer = answers[answers.length - 1];
    if (!answer) return;
    const questions = document.querySelectorAll<HTMLElement>(QUESTION);
    const question = questions[questions.length - 1]?.innerText.trim() ?? "";
    setBusy(true);
    track("share_answer");

    const dark = getComputedStyle(answer).color.match(/\d+/g)?.map(Number).every((c) => c > 150);
    const frame = document.createElement("div");
    frame.style.cssText = `position:fixed;left:-10000px;top:0;width:880px;padding:36px 40px 28px;box-sizing:border-box;
      background:${dark ? "#111827" : "#FFFFFF"};color:${dark ? "#F9FAFB" : "#111827"};font-family:Inter,system-ui,sans-serif;`;
    frame.innerHTML = `
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px">
        <img src="/nk-logo.svg" width="40" height="40" style="border-radius:10px" />
        <div style="font-weight:700;font-size:20px">Ask Bengaluru</div>
      </div>
      <div style="display:inline-block;background:#DD3333;color:#fff;border-radius:18px;padding:10px 16px;font-size:17px;font-weight:600;margin-bottom:20px;max-width:100%"></div>`;
    (frame.lastElementChild as HTMLElement).textContent = question;
    const clone = answer.cloneNode(true) as HTMLElement;
    // Drop follow-up buttons from the image: they do nothing in a picture.
    clone.querySelectorAll("button").forEach((b) => {
      if (b.closest('[role="group"],[role="tablist"]')) return;
      b.remove();
    });
    frame.appendChild(clone);
    const foot = document.createElement("div");
    foot.style.cssText =
      "display:flex;justify-content:space-between;margin-top:24px;padding-top:14px;border-top:3px solid #DD3333;font-size:14px;opacity:.85";
    foot.innerHTML = `<span>ask-blr.nammakasa.in</span><span>Data: NammaKasa · Built with OpenUI</span>`;
    frame.appendChild(foot);
    document.body.appendChild(frame);

    try {
      const url = await toPng(frame, { pixelRatio: 2, cacheBust: false, skipFonts: false });
      const blob = await (await fetch(url)).blob();
      const file = new File([blob], "ask-bengaluru.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: `${question} #BurnTheChat` }).catch(() => {});
      } else {
        const a = document.createElement("a");
        a.href = url;
        a.download = "ask-bengaluru.png";
        a.click();
      }
    } catch (err) {
      console.error("Share image failed", err);
    } finally {
      frame.remove();
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      disabled={busy}
      title="Save the latest answer as an image"
      style={{
        border: "1px solid rgba(127,127,127,.3)",
        borderRadius: 999,
        padding: "4px 12px",
        fontSize: 13,
        fontWeight: 600,
        cursor: busy ? "wait" : "pointer",
        background: "transparent",
        color: "inherit",
      }}
    >
      {busy ? "…" : label}
    </button>
  );
}
