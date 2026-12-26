import type { Metadata } from "next";
import { CopyBlock } from "@/components/about/copy-block";
import { Cover } from "@/components/about/cover";
import { share } from "@/lib/share";
import { about } from "@/data/about";

export const metadata: Metadata = {
  title: "About — Ernest Son",
  description:
    "Ernest Son — Lead Product Designer in Atlanta, GA. From mechanical engineering to product design.",
  openGraph: share("About — Ernest Son", "/about"),
};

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
    </div>
  );
}
