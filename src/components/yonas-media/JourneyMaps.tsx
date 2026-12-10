"use client";

import { useState } from "react";
import { Lightbox } from "../lightbox";
import { Caption } from "../caption";

const map = {
  src: "/images/yonas-media/journey-map-ben.png",
  alt: "Ben — current-state journey map (booking inquiry response)",
};

export function JourneyMaps() {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  return (
    <>
      <div>
        <button
          type="button"
          aria-label="Open journey map at full size"
          onClick={() => setLightboxOpen(true)}
          className="w-full aspect-[4/3] md:aspect-[16/9] cutout cursor-zoom-in block"
        >
          <img
            src={map.src}
            alt={map.alt}
            className="absolute top-0 left-0 w-full max-w-none h-auto journey-map-wide"
            draggable={false}
          />
          <span
            className="pointer-events-none absolute right-10 bottom-10 rounded-sm bg-text-primary px-10 py-5 text-small text-bg-primary select-none"
          >
            View full size ↗
          </span>
        </button>

        <Caption label="Ben’s booking process." className="mt-10">
          Before any design work.
        </Caption>
      </div>

      {lightboxOpen && (
        <Lightbox src={map.src} alt={map.alt} onClose={() => setLightboxOpen(false)} />
      )}
    </>
  );
}
