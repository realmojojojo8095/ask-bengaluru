// Same-origin proxy for NammaKasa report photos, so answers with photos can be
// saved as a share image. Only nammakasa.in/photo/reports/* is allowed.
export const runtime = "nodejs";

export async function GET(req: Request) {
  const path = new URL(req.url).searchParams.get("p") ?? "";
  if (!/^reports\/[\w.-]+\.(jpe?g|png|webp)$/i.test(path)) {
    return new Response("Bad photo path", { status: 400 });
  }
  const upstream = await fetch(`https://nammakasa.in/photo/${path}`);
  if (!upstream.ok) return new Response("Photo not found", { status: upstream.status });
  return new Response(upstream.body, {
    headers: {
      "content-type": upstream.headers.get("content-type") ?? "image/jpeg",
      "cache-control": "public, max-age=86400, s-maxage=604800, immutable",
    },
  });
}
