import { dataRows } from "@/lib/tools/nammakasa";

// Report locations for up to 6 wards, for the pins on WardMap. Locations only:
// no photos, names or reporter details.
export const runtime = "nodejs";

export async function GET(req: Request) {
  const ids = (new URL(req.url).searchParams.get("wards") ?? "")
    .split(",")
    .map(Number)
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= 369)
    .slice(0, 6);
  if (ids.length === 0) return Response.json({ pins: [] });
  try {
    const today = Date.now();
    const lists = await Promise.all(ids.map((id) => dataRows(`ward=${id}`)));
    const pins = lists.flat().map((r) => ({
      lat: r.latitude,
      lng: r.longitude,
      open: !r.cleared_date,
      days: Math.round((today - Date.parse(r.report_date + "T00:00:00Z")) / 86400000),
    }));
    return Response.json(
      { pins },
      { headers: { "cache-control": "public, s-maxage=600, stale-while-revalidate=3600" } },
    );
  } catch (err) {
    return Response.json({ pins: [], error: (err as Error).message }, { status: 502 });
  }
}
