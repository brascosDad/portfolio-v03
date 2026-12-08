import { Hood } from "@/components/hood";
import { Hero } from "@/components/hero";
import { WalkthroughsSection } from "@/components/walkthroughs-section";
import { WorkSection } from "@/components/work-section";
import { Marquee } from "@/components/marquee";
import { HardwareSection } from "@/components/hardware-section";
import { Footer } from "@/components/footer";

export default function HomePage() {
  return (
    <>
    {/* The whole page holds still for a short scroll while the hero plays. */}
    <div data-hero-track>
      <div className="hero-pin flex flex-col">
        <Hero />
        <WalkthroughsSection />
        <div className="mt-[60px]"><WorkSection /></div>
        <div className="mt-[60px]"><Marquee /></div>
        <div className="mt-[60px]"><HardwareSection /></div>
        <div className="mt-(--footer-gap)"><Footer /></div>
      </div>
      <div className="hero-runway" />
    </div>
    <Hood />
    </>
  );
}
