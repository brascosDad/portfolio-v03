import { about } from "@/data/about";
import { Window } from "@/components/window";
import { CopyBlock } from "./copy-block";
import { AboutPhoto } from "./photo";

// Two photos set like magazine covers. Each is a stack: the photo, its title, then me cut
// out of the same photo, so the title runs behind me. On stage only the title's last
// letter goes behind; the rest stays in front so it can be read.
export function Covers() {
  const [first, second] = about.music.title;
  return (
    <div className="about-covers grid gap-10 md:gap-20 lg:grid-cols-2">
      <Window className="about-cover text-bg-primary">
        <div className="about-picture">
          <AboutPhoto src="/about/stage.webp" alt="Ernest singing and playing electric guitar with his band" />
          <div aria-hidden className="about-behind">
            <p className="about-title about-title-stage"><span className="invisible">{first.slice(0, -1)}</span><span className="about-stem">{first.slice(-1)}</span></p>
          </div>
          <h1 className="about-title about-title-stage">
            {first.slice(0, -1)}<span className="opacity-0">{first.slice(-1)}</span> <br />{second}
          </h1>
        </div>
        <div className="about-words">
          <CopyBlock id="got" />
          <CopyBlock id="now" />
        </div>
      </Window>
      <Window className="about-cover text-bg-primary">
        <div className="about-picture">
          <AboutPhoto src="/about/rowing.webp" alt="Ernest rowing a boat on a mountain lake" />
          <div className="about-sky absolute inset-x-0 top-0 h-1/2" />
          <p className="about-title about-title-river">{about.river.title}</p>
          <AboutPhoto src="/about/rowing-front.webp" alt="" />
        </div>
        <div className="about-words">
          <CopyBlock id="off" />
          <CopyBlock id="connect" />
        </div>
      </Window>
    </div>
  );
}
