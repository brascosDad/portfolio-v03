import Image from "next/image";
import { clsx } from "clsx";
import { Window } from "@/components/window";

interface CoverProps {
  // The photo, and the person cut out of it. Same size and crop, so they line up.
  photo: { src: string; front: string; alt: string };
  // One string per line
  title: string[];
  heading?: "h1" | "p";
  // How the title meets the person: all of it runs behind them, or only the last
  // letters of its first line (how many: --about-tuck)
  behind: "all" | "last-letters";
  className?: string; // where the title and photo sit
  children: React.ReactNode; // the words along the bottom
}

// A photo set like a magazine cover: the photo, its title, then the person again on top,
// so the type runs behind them. The words sit in the grid's second row (see .about-covers),
// so they line up across covers whatever their length.
export function Cover({ photo, title, heading: Title = "p", behind, className, children }: CoverProps) {
  const [first, ...rest] = title;
  const layer = { fill: true, priority: true, sizes: "(min-width: 1024px) 60vw, 120vw" } as const;
  const lines = (
    <>
      <span className="about-letter-rest">{first.slice(0, -2)}</span>
      {first.slice(-2).split("").map((letter, i) => <span key={i} className={`about-letter-${2 - i}`}>{letter}</span>)}
      {rest.map((line) => <span key={line} className="about-letter-rest"> <br />{line}</span>)}
    </>
  );

  return (
    <Window className={clsx("about-cover text-bg-primary", className)}>
      <div className="about-picture">
        <div className="about-layer"><Image {...layer} src={photo.src} alt={photo.alt} /></div>
        {behind === "all" ? (
          <>
            <div className="about-sky absolute inset-x-0 top-0 h-1/2" />
            <Title className="about-title">{title.join(" ")}</Title>
            <div className="about-layer"><Image {...layer} src={photo.front} alt="" /></div>
          </>
        ) : (
          <>
            <div aria-hidden className="about-behind" style={{ maskImage: `url("${photo.front}"), linear-gradient(black 0 0)` }}>
              <p className="about-title">{lines}</p>
            </div>
            <Title className="about-title">{lines}</Title>
          </>
        )}
      </div>
      <div className="about-words">{children}</div>
    </Window>
  );
}
