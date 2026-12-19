# Ask Bengaluru

**Ask about garbage in any Bengaluru ward. The answer comes back as a live page, not a wall of text.**

**Try it: [ask-blr.nammakasa.in](https://ask-blr.nammakasa.in)**

Built with [OpenUI](https://www.openui.com) for the [Burn The Chat](https://www.burnthechat.com/) buildathon (Application track), on live data from [NammaKasa](https://nammakasa.in).

## What it does

NammaKasa is a public record of garbage spots reported by Bengaluru residents, mapped to the city's 369 wards and five corporations. Every report is reviewed before it goes public.

Ask Bengaluru turns questions about that record into interactive answers:

- **"Which South Bengaluru wards have waited longest for cleanup?"** → stat cards, a bar chart and a ranked table with links to each ward's page.
- **"How is Bellandur doing compared to HSR Layout?"** → side-by-side cards and a comparison chart.
- **"Is the backlog growing week by week?"** → a weekly trend chart.
- **"What's open in Mahadevapura?"** → a constituency overview with its worst wards.
- **"Show me photos of Sunkenahalli's worst spots"** → citizen photos of the longest-waiting spots.
- **"Is Panathur getting better?"** → a ward's week-by-week trend.
- **ಕನ್ನಡ** → switch the language and every answer comes back in Kannada.
- **Map** → every answer that names wards shades them on a map of all 369 wards, in NammaKasa red.
- **Share** → save any answer as an image for X or LinkedIn.
- **"How is my ward doing?"** → one tap shares your location and finds your ward.
- **Report pins** → zoom into a ward and every report shows as a pin (red open, green cleared).
- **Before / after** → verified cleanups with the citizen photo next to the cleanup photo.
- **Most improved** → wards with the most verified cleanups lately.
- **Take action** → a polite, factual note to the ward office, with report links, that you edit and send yourself.

Every answer ends with follow-up buttons, so you can keep exploring without typing.

## How it works

```
Question → model (OpenUI Gateway) → NammaKasa tools → OpenUI Lang stream → live UI
```

- **UI:** OpenUI `AgentInterface` and the Intelligent UI component library (cards, charts, tables, buttons).
- **Agent:** Vercel AI SDK `streamText` with six tools in [`src/lib/tools/nammakasa.ts`](src/lib/tools/nammakasa.ts).
- **Data:** each tool calls NammaKasa's public MCP server, [`mcp.nammakasa.in`](https://mcp.nammakasa.in) (read-only, no sign-in, aggregates only). Tools return structured JSON, so charts use real numbers.
- **Prompt:** NammaKasa rules on top of the library's prompt, in [`src/lib/library.ts`](src/lib/library.ts): use only tool numbers, lead with stat cards and a chart, link ward pages, credit the source.

## Run it

```bash
npm install
npx @openuidev/cli@latest generate-api-key   # writes THESYS_API_KEY to .env
npm run dev
```

Optional: `NAMMAKASA_MCP_URL` (another NammaKasa MCP endpoint), `NK_DATA_API_KEY` (NammaKasa data API key, for ward trends), `NEXT_PUBLIC_DEFAULT_MODEL` (default model id).

## Data notes

"Open" means no verified cleanup photo yet. The connector returns counts, waits and rankings, never reporter identity or bulk rows.

Made in Bengaluru by Joe (NammaKasa).
