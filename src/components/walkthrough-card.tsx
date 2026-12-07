"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { trackWalkthroughPlay } from "@/lib/analytics";
import type { Walkthrough } from "@/lib/types";

function PlayIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" className="ml-[3px]">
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
        {playing ? (
          <iframe
            src={`https://www.loom.com/embed/${item.loomId}?autoplay=1&hide_owner=true&hide_share=true&hideEmbedTopBar=true`}
            title={`${item.title} walkthrough`}
            allow="autoplay; fullscreen"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button
            type="button"
            onClick={play}
            disabled={!recorded}
            aria-label={recorded ? `Play ${item.title} walkthrough, ${item.duration}` : `${item.title} walkthrough, coming soon`}
            className="group absolute inset-0 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent disabled:cursor-default"
          >
            {recorded && !noPoster && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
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
        )}
      </div>
      <div className="flex flex-col gap-5">
        <h3 className="text-h2 text-text-primary">{item.title}</h3>
        <p className="text-body text-text-muted">{item.subtitle}</p>
        {playing && item.details && (
          <p className="mt-5 text-small text-text-secondary">{item.details}</p>
        )}
        {playing && item.link?.href && (
          <a
            href={item.link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 self-start rounded-sm border border-border px-20 py-10 text-small font-bold text-accent hover:border-accent"
          >
            {item.link.label}
          </a>
        )}
      </div>
    </article>
  );
}
