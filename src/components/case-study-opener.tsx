import type { CaseStudyOpener as Opener } from "@/lib/types";

interface CaseStudyOpenerProps {
  opener: Opener;
}

// The work, before any words: the screen, sharp and large, over a soft picture of the world
// it's used in. It's there to balance the text, not to be read, so it's hidden from
// screen readers. Each project's framing is in globals.css (.case-opener[data-color]).
export function CaseStudyOpener({ opener: { color, mosaic, photo, shot } }: CaseStudyOpenerProps) {
  return (
    <div className="case-opener-frame">
      <div aria-hidden="true" data-color={color} className="case-opener">
        {mosaic && <div className="case-opener-mosaic" style={{ backgroundImage: `url(${mosaic})` }} />}
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo.src} width={photo.width} height={photo.height} alt="" fetchPriority="high" className="case-opener-photo" />
        )}
        {shot && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shot.src} width={shot.width} height={shot.height} alt="" fetchPriority="high" className="case-opener-shot" />
        )}
      </div>
    </div>
  );
}
