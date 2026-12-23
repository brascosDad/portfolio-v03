import { walkthroughs } from "@/data/walkthroughs";
import { WalkthroughCard } from "./walkthrough-card";

// Hidden on the production site until every video is recorded; preview
// deploys and local dev always show it so the layout can be reviewed.
const isProduction = process.env.NEXT_PUBLIC_VERCEL_ENV === "production";
const allRecorded = walkthroughs.every((w) => Boolean(w.loomId));

export function WalkthroughsSection() {
  if (isProduction && !allRecorded) return null;

  return (
    <section id="walkthroughs" className="page bg-bg-primary">
      <h2 className="text-eyebrow uppercase text-text-secondary">
        Walkthroughs
      </h2>
      <div className="mt-(--section-title-gap) grid grid-cols-1 gap-40 md:grid-cols-2 md:gap-30">
        {walkthroughs.map((item) => (
          <WalkthroughCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
