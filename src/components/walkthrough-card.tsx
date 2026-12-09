"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { trackWalkthroughPlay } from "@/lib/analytics";
import type { Walkthrough } from "@/lib/types";
import { VideoViewer } from "./video-viewer";

function PlayIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" className="ml-5">
      <path d="M8 5v14l11-7z" fill="currentColor" />
    </svg>
  );
}

export function WalkthroughCard({ item }: { item: Walkthrough }) {
  const [playing, setPlaying] = useState(false);
  const [noPoster, setNoPoster] = useState(false);
  const recorded = Boolean(item.loomId);

  const play = () => {
    if (!recorded) return;
    trackWalkthroughPlay(item.id);
    setPlaying(true);
  };

  return (
    <article className="flex flex-col gap-20">
      <div className="cutout aspect-video">
        <button
          type="button"
          data-video={item.loomId}
          onClick={play}
          disabled={!recorded}
          aria-label={recorded ? `Play ${item.title} walkthrough, ${item.duration}` : `${item.title} walkthrough, coming soon`}
          className="group absolute inset-0 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent disabled:cursor-default"
        >
          {recorded && !noPoster && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              loading="lazy"
              decoding="async"
              ref={(el) => {
                if (el?.complete && el.naturalWidth === 0) setNoPoster(true);
              }}
              src={item.poster ?? `/walkthrough-poster/${item.id}`}
              alt=""
              onError={() => setNoPoster(true)}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
            />
          )}
          <span
            className={clsx(
              "relative flex h-[56px] w-[56px] md:h-[72px] md:w-[72px] items-center justify-center rounded-full text-bg-primary transition-transform",
              recorded ? "bg-accent group-hover:bg-accent-hover group-hover:scale-105" : "bg-text-secondary",
            )}
          >
            <PlayIcon />
          </span>
          <span className="absolute bottom-10 right-10 md:bottom-20 md:right-20 rounded-sm bg-text-primary px-10 py-5 text-small font-bold text-bg-primary">
            {recorded ? item.duration : "Coming soon"}
          </span>
        </button>
      </div>
      <div className="flex flex-col gap-5">
        <h3 className="text-h2 text-text-primary">{item.title}</h3>
        <p className="text-body text-text-muted">{item.subtitle}</p>
      </div>
      {playing && item.loomId && (
        <VideoViewer loomId={item.loomId} title={item.title} onClose={() => setPlaying(false)} />
      )}
    </article>
  );
}
