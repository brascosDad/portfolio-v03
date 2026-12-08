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
          className="w-full max-w-[640px] aspect-[1/1.164] cutout cursor-zoom-in block"
        >
          <img
            src={map.src}
            alt={map.alt}
            className="absolute top-0 left-0 w-[200%] max-w-none h-auto journey-map-pan"
            draggable={false}
          />
          <span
            className="pointer-events-none absolute right-10 bottom-10 rounded-sm bg-text-primary px-10 py-5 text-small text-bg-primary select-none"
          >
            View full size ↗
          </span>
        </button>

        <Caption label="Current-state journey map — Ben." className="mt-10">
          Booking inquiry response flow, documented before any design work began. Five stages, peak frustration at stage two.
        </Caption>
      </div>

      {lightboxOpen && (
        <Lightbox src={map.src} alt={map.alt} onClose={() => setLightboxOpen(false)} />
      )}
    </>
  );
}
