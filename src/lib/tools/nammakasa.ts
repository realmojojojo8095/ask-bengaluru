/**
 * NammaKasa tools: live, read-only garbage-report aggregates for Bengaluru's
 * 369 wards, from the public NammaKasa MCP server (https://mcp.nammakasa.in).
 * Each tool forwards to the matching MCP tool and returns its structured JSON
 * plus the source line, so the model can draw charts and tables from real numbers.
 */
import { tool } from "ai";
import { z } from "zod";

const MCP_URL = process.env.NAMMAKASA_MCP_URL || "https://mcp.nammakasa.in";

let nextId = 1;

async function callMcp(
  name: string,
  args: Record<string, unknown>,
  signal?: AbortSignal,
) {
  try {
    const res = await fetch(MCP_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: nextId++,
        method: "tools/call",
        params: { name, arguments: args },
      }),
      signal,
    });
    const raw = await res.text();
    // Streamable HTTP may answer as SSE: take the last data line.
    const json = raw.trimStart().startsWith("{")
      ? JSON.parse(raw)
      : JSON.parse(
          raw
            .split("\n")
            .filter((l) => l.startsWith("data:"))
            .pop()!
            .slice(5),
        );
    if (json.error) return { error: json.error.message ?? "NammaKasa error" };
    const result = json.result ?? {};
    const text: string = (result.content ?? [])
      .map((c: { text?: string }) => c.text ?? "")
      .join("\n");
    if (result.isError) return { error: text || "NammaKasa error" };
    return {
      data: result.structuredContent ?? null,
      // The text keeps the source credit and any candidate list for ambiguous names.
      summary: text,
    };
  } catch (err) {
    return {
      error: `NammaKasa lookup failed: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

const SUPABASE_URL =
  process.env.NK_SUPABASE_URL || "https://tcldazhypyuutdpoksfx.supabase.co";
// Publishable key: safe to ship, the same one nammakasa.in uses in the browser.
const SUPABASE_KEY =
  process.env.NK_SUPABASE_KEY ||
  "sb_publishable_6Vrxyfjp1Tz7vssIVJ10-g_aUMd1rWQ";

// The app's own origin, so photos load same-origin (needed to save answers as images).
// The renderer only accepts absolute URLs. Locally, photos load straight from nammakasa.in.
const APP_ORIGIN =
  process.env.APP_ORIGIN ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "");

type Spot = {
  id: string;
  days: number;
  seen: number;
  address: string;
  severity: string;
};

/** Photos of a ward's longest-waiting open spots, from its public ward page and report pages. */
async function wardPhotos(ward: string, limit: number, signal?: AbortSignal) {
  const summary = await callMcp("ward_summary", { ward }, signal);
  const data = (
    summary as { data?: { page?: string; ward?: string; ward_kn?: string } }
  ).data;
  const slug = data?.page?.split("/ward/")[1];
  if (!slug) return summary; // ambiguous name or not found: pass the candidates through
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_ward_page`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, "content-type": "application/json" },
      body: JSON.stringify({ p_slug: slug }),
      signal,
    });
    const page = (await res.json()) as { top_spots?: Spot[] };
    const spots = (page.top_spots ?? []).slice(0, limit);
    const reports = await Promise.all(
      spots.map((s) => callMcp("get_report", { report: s.id }, signal)),
    );
    return {
      data: {
        ward: data?.ward,
        ward_kn: data?.ward_kn,
        page: data?.page,
        spots: reports
          .map((r, i) => {
            const d = ((r as { data?: Record<string, unknown> }).data ??
              {}) as Record<string, unknown>;
            const photo = typeof d.photo === "string" ? d.photo : "";
            // Serve through /api/photo so the answer can be saved as an image.
            const path = photo.split("nammakasa.in/photo/")[1];
            return {
              ...d,
              photo: path && APP_ORIGIN ? `${APP_ORIGIN}/api/photo?p=${encodeURIComponent(path)}` : photo,
              seen_by: spots[i].seen,
            };
          })
          .filter((r) => r.photo),
      },
      summary:
        "Longest-waiting open spots in the ward, with their citizen photos. Source: NammaKasa (nammakasa.in).",
    };
  } catch (err) {
    return {
      error: `Photo lookup failed: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

const DATA_API =
  process.env.NK_DATA_API_URL || `${SUPABASE_URL}/functions/v1/data-api`;

/** Week by week for one ward: reported, cleared, open at week end. Built from the NammaKasa data API. */
async function wardTrend(ward: string, weeks: number, signal?: AbortSignal) {
  const summary = await callMcp("ward_summary", { ward }, signal);
  const info = (
    summary as {
      data?: {
        ward_id?: number;
        ward?: string;
        ward_kn?: string;
        page?: string;
      };
    }
  ).data;
  if (!info?.ward_id) return summary;
  const key = process.env.NK_DATA_API_KEY;
  if (!key) return { error: "Ward trends are not set up on this server." };
  try {
    const res = await fetch(
      `${DATA_API}/reports?format=json&ward=${info.ward_id}`,
      {
        headers: { "x-api-key": key },
        signal,
      },
    );
    if (!res.ok) return { error: `NammaKasa data API answered ${res.status}` };
    const body = (await res.json()) as {
      data: { report_date: string; cleared_date: string }[];
    };
    // Monday-start weeks, newest last, like city_trend.
    const day = 86400000;
    const now = new Date();
    const monday = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
    );
    monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
    const rows = [];
    for (let i = weeks - 1; i >= 0; i--) {
      const start = monday.getTime() - i * 7 * day;
      const end = start + 7 * day;
      const t = (d: string) => (d ? Date.parse(d + "T00:00:00Z") : NaN);
      let reported = 0,
        cleared = 0,
        open = 0;
      for (const r of body.data) {
        const rd = t(r.report_date),
          cd = t(r.cleared_date);
        if (rd >= start && rd < end) reported++;
        if (cd >= start && cd < end) cleared++;
        if (rd < end && !(cd < end)) open++;
      }
      rows.push({
        week_start: new Date(start).toISOString().slice(0, 10),
        reported,
        cleared,
        open_at_end: open,
      });
    }
    const first = rows[0].open_at_end,
      last = rows[rows.length - 1].open_at_end;
    return {
      data: {
        ward: info.ward,
        ward_kn: info.ward_kn,
        ward_id: info.ward_id,
        page: info.page,
        weeks: rows,
        open_change: last - first,
      },
      summary: `${info.ward}, week by week (Monday start; the last week may be partial). Open at week end went from ${first} to ${last}. Source: NammaKasa (nammakasa.in).`,
    };
  } catch (err) {
    return {
      error: `Trend lookup failed: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

const corporation = z
  .enum(["Central", "North", "South", "East", "West"])
  .optional()
  .describe("Limit to one of Bengaluru's five city corporations.");
const constituency = z
  .string()
  .optional()
  .describe("Limit to one assembly constituency, e.g. Mahadevapura.");

export const nammakasaTools = {
  city_overview: tool({
    description:
      "Bengaluru garbage overview: open and cleared reports, last 30 days, split per corporation, and the wards with the most open reports. Optionally for one corporation or assembly constituency.",
    inputSchema: z.object({ corporation, assembly_constituency: constituency }),
    execute: (args, { abortSignal }) =>
      callMcp("city_overview", args, abortSignal),
  }),
  ward_summary: tool({
    description:
      "One ward in detail: open, cleared, waits, severity, recent activity and its page link. Accepts an English or Kannada name ('Bellandur'), 'East 15' style number, or ward id 1-369. Returns candidates when the name is ambiguous.",
    inputSchema: z.object({ ward: z.string().min(1) }),
    execute: (args, { abortSignal }) =>
      callMcp("ward_summary", args, abortSignal),
  }),
  rank_wards: tool({
    description:
      "Rank wards by open reports, oldest open report (days), median wait (days), new reports in 30 days, or share cleared. Optional corporation or constituency filter.",
    inputSchema: z.object({
      by: z
        .enum([
          "open",
          "oldest_open",
          "median_wait",
          "new_30_days",
          "cleared_share",
        ])
        .default("open"),
      order: z.enum(["desc", "asc"]).default("desc"),
      limit: z.number().int().min(1).max(25).default(10),
      corporation,
      assembly_constituency: constituency,
    }),
    execute: (args, { abortSignal }) =>
      callMcp("rank_wards", args, abortSignal),
  }),
  compare_wards: tool({
    description: "Compare 2 to 6 wards side by side (names or numbers).",
    inputSchema: z.object({ wards: z.array(z.string()).min(2).max(6) }),
    execute: (args, { abortSignal }) =>
      callMcp("compare_wards", args, abortSignal),
  }),
  city_trend: tool({
    description:
      "Week by week: reports filed, reports cleared, and open at week end. Citywide or for one corporation.",
    inputSchema: z.object({
      weeks: z.number().int().min(2).max(52).default(12),
      corporation,
    }),
    execute: (args, { abortSignal }) =>
      callMcp("city_trend", args, abortSignal),
  }),
  get_report: tool({
    description:
      "One public report from its nammakasa.in link or id, with photo links.",
    inputSchema: z.object({ report: z.string().min(1) }),
    execute: (args, { abortSignal }) =>
      callMcp("get_report", args, abortSignal),
  }),
  ward_photos: tool({
    description:
      "Citizen photos of a ward's longest-waiting open garbage spots (up to 4): photo URL, address, size, days open, people who saw it, report link. Use when the user asks to see a ward, its photos, its worst spots, or what it looks like.",
    inputSchema: z.object({
      ward: z.string().min(1),
      limit: z.number().int().min(1).max(4).default(3),
    }),
    execute: ({ ward, limit }, { abortSignal }) =>
      wardPhotos(ward, limit, abortSignal),
  }),
  ward_trend: tool({
    description:
      "One ward week by week: reports filed, reports cleared, and open at week end, plus the change in open over the period. Use for 'is my ward getting better or worse', 'trend in <ward>', or how a ward changed over time.",
    inputSchema: z.object({
      ward: z.string().min(1),
      weeks: z.number().int().min(4).max(52).default(12),
    }),
    execute: ({ ward, weeks }, { abortSignal }) =>
      wardTrend(ward, weeks, abortSignal),
  }),
} as const;
