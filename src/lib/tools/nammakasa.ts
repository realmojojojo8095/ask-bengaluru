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

async function callMcp(name: string, args: Record<string, unknown>, signal?: AbortSignal) {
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
    return { error: `NammaKasa lookup failed: ${err instanceof Error ? err.message : String(err)}` };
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
    execute: (args, { abortSignal }) => callMcp("city_overview", args, abortSignal),
  }),
  ward_summary: tool({
    description:
      "One ward in detail: open, cleared, waits, severity, recent activity and its page link. Accepts an English or Kannada name ('Bellandur'), 'East 15' style number, or ward id 1-369. Returns candidates when the name is ambiguous.",
    inputSchema: z.object({ ward: z.string().min(1) }),
    execute: (args, { abortSignal }) => callMcp("ward_summary", args, abortSignal),
  }),
  rank_wards: tool({
    description:
      "Rank wards by open reports, oldest open report (days), median wait (days), new reports in 30 days, or share cleared. Optional corporation or constituency filter.",
    inputSchema: z.object({
      by: z
        .enum(["open", "oldest_open", "median_wait", "new_30_days", "cleared_share"])
        .default("open"),
      order: z.enum(["desc", "asc"]).default("desc"),
      limit: z.number().int().min(1).max(25).default(10),
      corporation,
      assembly_constituency: constituency,
    }),
    execute: (args, { abortSignal }) => callMcp("rank_wards", args, abortSignal),
  }),
  compare_wards: tool({
    description: "Compare 2 to 6 wards side by side (names or numbers).",
    inputSchema: z.object({ wards: z.array(z.string()).min(2).max(6) }),
    execute: (args, { abortSignal }) => callMcp("compare_wards", args, abortSignal),
  }),
  city_trend: tool({
    description:
      "Week by week: reports filed, reports cleared, and open at week end. Citywide or for one corporation.",
    inputSchema: z.object({
      weeks: z.number().int().min(2).max(52).default(12),
      corporation,
    }),
    execute: (args, { abortSignal }) => callMcp("city_trend", args, abortSignal),
  }),
  get_report: tool({
    description: "One public report from its nammakasa.in link or id, with photo links.",
    inputSchema: z.object({ report: z.string().min(1) }),
    execute: (args, { abortSignal }) => callMcp("get_report", args, abortSignal),
  }),
} as const;
