import { Window } from "@/components/window";
import { CopyBlock } from "./copy-block";
import { AboutPhoto } from "./photo";

// Option 3. One wide picture: the lake turns into the stage, and the words run along the bottom.
export function DoubleExposure() {
  return (
    <Window className="about-screen about-blend flex flex-col justify-end text-bg-primary">
      <div className="about-blend-stage"><AboutPhoto name="stage" className="object-[0%_0%]" /></div>
      <div className="about-blend-row"><AboutPhoto name="rowing" className="object-[50%_0%]" /></div>
      <div className="about-shade absolute inset-x-0 bottom-0 h-[58%] md:h-[70%]" />
      <div className="relative z-10 p-20 md:p-40">
        <h1 className="text-h1">I&rsquo;ve always built things.<br />The materials just changed.</h1>
        <div className="mt-20 grid gap-20 sm:grid-cols-2 md:mt-30 md:gap-30 lg:grid-cols-4">
          <CopyBlock id="off" />
          <CopyBlock id="got" />
          <CopyBlock id="now" />
          <CopyBlock id="connect" />
        </div>
      </div>
    </Window>
  );
}
