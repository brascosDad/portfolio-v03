import { walkthroughs } from "@/data/walkthroughs";
import type { Walkthrough } from "@/lib/types";
import { WalkthroughCard } from "./walkthrough-card";

// Hidden on the production site until every video is recorded; preview
// deploys and local dev always show it so the layout can be reviewed.
const isProduction = process.env.NEXT_PUBLIC_VERCEL_ENV === "production";
const allRecorded = walkthroughs.every((w) => Boolean(w.loomId));

// Asks Loom for each video's thumbnail. If Loom doesn't answer, the card
// falls back to its plain surface. A poster set in the data file wins.
async function withLoom(item: Walkthrough): Promise<Walkthrough> {
  if (!item.loomId || item.poster) return item;
  try {
    const res = await fetch(
      `https://www.loom.com/v1/oembed?url=https://www.loom.com/share/${item.loomId}`,
      { next: { revalidate: 86400 }, signal: AbortSignal.timeout(5000) },
    );
    if (!res.ok) return item;
    const video = (await res.json()) as { thumbnail_url?: string };
    return { ...item, poster: video.thumbnail_url ?? item.poster };
  } catch {
    return item;
  }
}

export async function WalkthroughsSection() {
  if (isProduction && !allRecorded) return null;

  const items = await Promise.all(walkthroughs.map(withLoom));

  return (
    <section id="walkthroughs" className="w-full bg-bg-primary max-w-[1440px] mx-auto px-10 md:px-30 lg:px-60">
      <div className="flex flex-col gap-5 md:flex-row md:items-baseline md:justify-between">
        <h2 className="text-eyebrow uppercase text-text-secondary">
          Walkthroughs
        </h2>
        <p className="text-small text-text-secondary">Two short videos · about 4 min each</p>
      </div>
      <div className="mt-[20px] grid grid-cols-1 gap-40 md:grid-cols-2 md:gap-30">
        {items.map((item) => (
          <WalkthroughCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
