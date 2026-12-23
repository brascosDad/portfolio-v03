import { clsx } from "clsx";
import type { CaseStudyOpener as Opener } from "@/lib/types";

interface CaseStudyOpenerProps {
  opener: Opener;
}

// The work, before any words: screens from the project on its own color, tilted or run off
// the edge. It's there to balance the text, not to be read, so it's hidden from screen
// readers. Sizes are in globals.css (.case-opener).
export function CaseStudyOpener({ opener }: CaseStudyOpenerProps) {
  return (
    <div className="case-opener-frame">
      <div aria-hidden="true" data-color={opener.color} className="case-opener">
        <div className={clsx("case-opener-shots", opener.shots.length > 1 ? "case-opener-phones" : "case-opener-screen", opener.tilted && "case-opener-tilted")}>
          {opener.shots.map((shot) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={shot.src} src={shot.src} width={shot.width} height={shot.height} alt="" fetchPriority="high" />
          ))}
        </div>
      </div>
    </div>
  );
}
