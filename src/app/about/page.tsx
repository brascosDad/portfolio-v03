import type { Metadata } from "next";
import { CopyBlock } from "@/components/about/copy-block";
import { Cover } from "@/components/about/cover";
import { TweakPanel } from "@/components/system/tweak-panel";
import { about } from "@/data/about";

export const metadata: Metadata = {
  title: "About — Ernest Son",
  description:
    "Ernest Son — Lead Product Designer in Atlanta, GA. From mechanical engineering to product design.",
};

// Only where we know it isn't the live site
const tweaking = process.env.NODE_ENV === "development" || [process.env.NEXT_PUBLIC_VERCEL_ENV, process.env.VERCEL_ENV].includes("preview");

export default function AboutPage() {
  return (
    <div className="page pt-60 pb-20 md:pt-100">
      <div className="about-covers">
        <Cover {...about.music} heading="h1" behind="last-letters" className="about-stage">
          <CopyBlock id="got" />
          <CopyBlock id="now" />
        </Cover>
        <Cover {...about.river} behind="all" className="about-river">
          <CopyBlock id="off" />
          <CopyBlock id="connect" />
        </Cover>
      </div>
      {tweaking && <TweakPanel />}
    </div>
  );
}
