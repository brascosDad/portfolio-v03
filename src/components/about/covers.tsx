import { about } from "@/data/about";
import { Window } from "@/components/window";
import { CopyBlock } from "./copy-block";
import { AboutPhoto } from "./photo";

// Option 1. Two photos, set like magazine covers. The first title runs behind my head.
export function Covers() {
  return (
    <div className="about-screen grid gap-10 md:grid-cols-2 md:gap-20">
      <h1 className="sr-only">{about.headline}</h1>
      <Window className="flex min-h-[640px] flex-col justify-end text-bg-primary">
        <AboutPhoto name="rowing" className="object-[50%_0%]" />
        <div className="about-sky absolute inset-x-0 top-0 h-1/2" />
        <p aria-hidden className="about-cover-title absolute inset-x-0 top-[5%] text-center">Off the clock</p>
        <AboutPhoto name="rowing-front" className="object-[50%_0%]" />
        <div className="about-shade absolute inset-x-0 bottom-0 h-[62%]" />
        <div className="relative z-10 grid gap-20 p-20 sm:grid-cols-2 md:gap-30 md:p-30">
          <CopyBlock id="off" titled={false} />
          <CopyBlock id="connect" />
        </div>
      </Window>
      <Window className="flex min-h-[640px] flex-col justify-end text-bg-primary">
        <AboutPhoto name="stage" className="object-[20%_0%]" />
        <div className="about-shade absolute inset-x-0 bottom-0 h-[75%]" />
        <div className="relative z-10 p-20 md:p-30">
          <p aria-hidden className="about-cover-title">Plays well<br />with others</p>
          <div className="mt-20 grid gap-20 sm:grid-cols-2 md:gap-30">
            <CopyBlock id="got" />
            <CopyBlock id="now" />
          </div>
        </div>
      </Window>
    </div>
  );
}
