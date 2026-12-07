import { walkthroughs } from "@/data/walkthroughs";

// Redirects to a walkthrough's Loom thumbnail. Runs when someone visits, not
// during the build, so a slow answer from Loom can never block a release.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = walkthroughs.find((w) => w.id === id);
  if (!item?.loomId) return new Response(null, { status: 404 });
  try {
    const res = await fetch(
      `https://www.loom.com/v1/oembed?url=https://www.loom.com/share/${item.loomId}`,
      { signal: AbortSignal.timeout(4000) },
    );
    const { thumbnail_url: url } = (await res.json()) as { thumbnail_url?: string };
    if (!url || !new URL(url).hostname.endsWith(".loom.com")) throw new Error("no thumbnail");
    return new Response(null, {
      status: 302,
      headers: { Location: url, "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" },
    });
  } catch {
    return new Response(null, { status: 404, headers: { "Cache-Control": "public, s-maxage=300" } });
  }
}
