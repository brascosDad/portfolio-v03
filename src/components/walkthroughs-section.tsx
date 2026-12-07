import { walkthroughs } from "@/data/walkthroughs";
import { WalkthroughCard } from "./walkthrough-card";

// Hidden on the production site until every video is recorded; preview
// deploys and local dev always show it so the layout can be reviewed.
const isProduction = process.env.NEXT_PUBLIC_VERCEL_ENV === "production";
const allRecorded = walkthroughs.every((w) => Boolean(w.loomId));

export function WalkthroughsSection() {
  if (isProduction && !allRecorded) return null;

  return (
    <section id="walkthroughs" className="w-full bg-bg-primary max-w-[1440px] mx-auto px-10 md:px-30 lg:px-60">
      <div className="flex flex-col gap-5 md:flex-row md:items-baseline md:justify-between">
        <h2 className="text-eyebrow uppercase text-text-secondary">
          Walkthroughs
        </h2>
        <p className="text-small text-text-secondary">Two short videos · about 4 min each</p>
      </div>
      <div className="mt-[20px] grid grid-cols-1 gap-40 md:grid-cols-2 md:gap-30">
        {walkthroughs.map((item) => (
          <WalkthroughCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
