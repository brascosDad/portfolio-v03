"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { clsx } from "clsx";
import type { CaseStudy, BentoMediaItem } from "@/lib/types";
import { Outcomes } from "./outcomes";
import { InteractiveCue } from "./interactive-cue";
import { LeftoverTasksDemo } from "./yonas-media/reel/LeftoverTasks";
import { PhoneFrame, ResponsivePhone } from "./phone-frame";
import { DeviceFrame } from "./device-frame";
import { LazyVideo } from "./lazy-video";
import { PlaceholderImage } from "./placeholder-image";
import { ReelPoster } from "./yonas-media/reel/ReelPoster";
import { useChoice } from "@/lib/use-choice";
import { useCanPlay } from "@/lib/use-can-play";
import { useIsMd } from "@/lib/use-is-md";
import { trackPrototypeInteraction } from "@/lib/analytics";

const ApplyFlowPrototype = dynamic(
  () => import("./homedepot/ApplyFlowPrototype").then((m) => m.ApplyFlowPrototype),
);
const ProfileBuilderPrototype = dynamic(
  () => import("./homedepot/ProfileBuilderPrototype").then((m) => m.ProfileBuilderPrototype),
);
const YonasReel = dynamic(
  () => import("./yonas-media/reel").then((m) => m.YonasReel),
  { ssr: false, loading: () => <ReelPoster /> },
);
const YonasPrototype = dynamic(
  () => import("./yonas-media/reel").then((m) => m.YonasPrototype),
  { ssr: false, loading: () => <ReelPoster /> },
);
const VenueSearch = dynamic(() => import("./yonas-media/reel/YonasDetails").then((m) => m.VenueSearch));
const AccordSearch = dynamic(() => import("./autotrader/AccordSearch").then((m) => m.AccordSearch));
const MilesCard = dynamic(() => import("./akqa/MilesCard").then((m) => m.MilesCard));
const RefundCard = dynamic(() => import("./akqa/RefundCard").then((m) => m.RefundCard));
const ValidationQueue = dynamic(() => import("./cardlytics/ValidationQueue").then((m) => m.ValidationQueue));
const CancelFlow = dynamic(() => import("./akqa/CancelFlow").then((m) => m.CancelFlow));
const TourDates = dynamic(() => import("./yonas-media/reel/YonasDetails").then((m) => m.TourDates));
const ValidationTool = dynamic(() => import("./cardlytics/Details").then((m) => m.ValidationTool));
const Performance = dynamic(() => import("./cardlytics/Details").then((m) => m.Performance));
const Impact = dynamic(() => import("./cardlytics/Details").then((m) => m.Impact));
const YonasStatic = dynamic(
  () => import("./yonas-media/reel").then((m) => m.YonasStatic),
  { ssr: false, loading: () => <ReelPoster /> },
);

function YonasBentoView() {
  const live = useCanPlay() === "live";
  const reel = useChoice("--yonas", "tool") === "reel";
  // SSR and smaller screens get the static snapshot so there's no
  // wasted animation work on mobile and no layout shift on swap.
  return (
    <div>
      <DeviceFrame kind="desktop" crop>
        {live && reel ? <YonasReel /> : live ? <YonasPrototype /> : <YonasStatic />}
      </DeviceFrame>
    </div>
  );
}

// Autotrader's search page: rebuilt in code so the Accord moment can be timed (default),
// or the old recording
const AT_VIDEO: BentoMediaItem = { type: "video", src: "/videos/AT-SRP-screen-v2.mp4", alt: "SRP filters walkthrough", loopDelay: 1000, frame: "desktop" };
function AutotraderSearch() {
  if (useChoice("--autotrader-srp", "code") === "video") {
    return (
      <DeviceFrame kind="desktop" crop>
        <DelayedVideo media={AT_VIDEO} className="block w-full" />
      </DeviceFrame>
    );
  }
  return <AccordSearch />;
}

// Under the Yonas monitor: Leftover Tasks playing itself (default), or the calendar
function YonasDetail() {
  return useChoice("--yonas-detail", "tasks") === "calendar" ? <TourDates /> : <LeftoverTasksDemo />;
}

const AiProfilePrototype = () => <ProfileBuilderPrototype written />;

const componentMap: Record<string, React.ComponentType> = {
  "ai-profile": AiProfilePrototype,
  "apply-flow": ApplyFlowPrototype,
  "profile-builder": ProfileBuilderPrototype,
};

// Close-ups that size themselves
const detailMap: Record<string, React.ComponentType> = {
  "venue-search": VenueSearch,
  "tour-dates": YonasDetail,
  "accord-search": AutotraderSearch,
  "akqa-miles": MilesCard,
  "akqa-refund": RefundCard,
  "validation-queue": ValidationQueue,
  "cancel-flow": CancelFlow,
  "validation-tool": ValidationTool,
  performance: Performance,
  impact: Impact,
};

const PHONE_FRAMED_COMPONENTS = new Set(["apply-flow", "profile-builder", "ai-profile"]);


const CARDLYTICS_ORIGINAL: BentoMediaItem[] = [
  { type: "video", src: "/videos/CDLX-TQ-animation.mov", alt: "The validation tool", scale: 0.83, translateY: -55 },
  { type: "video", src: "/videos/CDLX-analytics-animation.mov", alt: "Analytics", scale: 0.85 },
];

// A screenshot: in its phone when it's from one, as a plain picture otherwise
function Shot({ item, className, width }: { item: BentoMediaItem; className?: string; width?: number }) {
  if (item.frame === "phone") {
    return (
      <div className="mx-auto shrink-0" style={{ width }}>
        <DeviceFrame kind="phone">
          <img loading="lazy" decoding="async" src={item.src || ""} alt={item.alt || ""} />
        </DeviceFrame>
      </div>
    );
  }
  return <img loading="lazy" decoding="async" src={item.src || ""} alt={item.alt || ""} className={className} />;
}

interface WorkCardProps {
  study: CaseStudy;
}

// The live prototypes are built at 390 × 780; the phone is sized so its screen is exactly
// that (bezel 3.2% of the phone's width on each side).

function DelayedVideo({ media, className, style }: { media: BentoMediaItem; className?: string; style?: React.CSSProperties }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleEnded = useCallback(() => {
    if (media.loopDelay && videoRef.current) {
      setTimeout(() => {
        videoRef.current?.play();
      }, media.loopDelay);
    }
  }, [media.loopDelay]);

  return (
    <LazyVideo
      ref={videoRef}
      src={media.src || ""}
      loop={!media.loopDelay}
      className={className}
      style={style}
      onEnded={media.loopDelay ? handleEnded : undefined}
    />
  );
}

function BentoCell({ media, still = false }: { media: BentoMediaItem; still?: boolean }) {
  if (media.type === "video" && media.src && media.frame === "baked") {
    return <DelayedVideo media={media} className="mx-auto block w-full max-w-[1000px] mix-blend-multiply" />;
  }

  if (media.type === "video" && media.src && media.frame) {
    return (
      <DeviceFrame kind={media.frame as "laptop" | "desktop" | "phone"} crop={media.frame === "desktop"}>
        <DelayedVideo media={media} className="block w-full" style={media.scale ? { scale: String(media.scale) } : undefined} />
      </DeviceFrame>
    );
  }

  if (media.type === "video" && media.src) {
    const hasTransform = media.scale || media.translateY;
    return (
      <div className="overflow-hidden aspect-video">
        <DelayedVideo
          media={media}
          className="w-full object-cover"
          style={hasTransform ? {
            transform: `scale(${media.scale ?? 1}) translateY(${media.translateY ?? 0}px)`,
          } : undefined}
        />
      </div>
    );
  }

  if (media.type === "image" && media.src) {
    return (
      <img
        loading="lazy"
        decoding="async"
        src={media.src}
        alt={media.alt || ""}
        className="mx-auto object-contain rounded-lg w-1/2"
      />
    );
  }

  if (media.type === "component" && media.componentId) {
    if (media.componentId === "yonas-reel") {
      return (
        <div className="w-full" onClick={() => trackPrototypeInteraction("yonas")}>
          <YonasBentoView />
        </div>
      );
    }

    const Detail = detailMap[media.componentId];
    if (Detail) return <Detail />;

    const Component = componentMap[media.componentId];
    if (!Component) return <PlaceholderImage label={media.alt || "Component"} aspect="video" />;

    if (PHONE_FRAMED_COMPONENTS.has(media.componentId)) {
      // On a phone the prototypes are only screens: too small to use, so nothing
      // takes a tap and a swipe always scrolls the row. Tablet and up can play.
      return (
        <ResponsivePhone>
          <div
            onClick={still ? undefined : () => trackPrototypeInteraction("homedepot")}
            inert={still}
            className={clsx(still && "pointer-events-none select-none")}
          >
            <PhoneFrame>
              <Component />
            </PhoneFrame>
          </div>
        </ResponsivePhone>
      );
    }

    const s = media.scale ?? 0.8;
    return (
      <div
        className="relative overflow-hidden rounded-lg mx-auto"
        style={{ width: Math.round(390 * s), height: Math.round(780 * s) }}
      >
        <div
          className="absolute top-0 left-0 origin-top-left"
          style={{ transform: `scale(${s})`, width: 390, height: 780 }}
        >
          <Component />
        </div>
      </div>
    );
  }

  return <PlaceholderImage label={media.alt || "Image"} aspect="video" />;
}

export function WorkCard({ study }: WorkCardProps) {
  const original = useChoice("--cardlytics", "closeup") === "original" && study.slug === "work/cdlxqt";
  const two = useChoice("--homedepot", "three") === "two" && study.slug === "work/homedepot";
  const layout = original ? "hero-hero" : two ? "side-by-side" : study.bentoLayout || "hero-split";
  const all = study.bentoMedia || [
    { type: "placeholder" as const, alt: study.meta.company },
    { type: "placeholder" as const, alt: "Detail" },
    { type: "placeholder" as const, alt: "Detail" },
  ];
  const media = original ? CARDLYTICS_ORIGINAL : two ? all.slice(1).reverse() : all;
  const place = useChoice("--card-meta-place", "beside");
  // Only say "Interactive" where the piece really is: the Home Depot phones from
  // tablet up, the Yonas booking tool wherever there's room to use it (elsewhere it's a still)
  const isMd = useIsMd();
  const live = useCanPlay() === "live";
  const phonesLive = isMd !== false;
  const chips = !!study.aiTools?.length;
  // Beside the title on a wide screen, company and years sit on the chips' line when
  // there are chips, else on the title's last line
  const onChips = place === "beside" && chips;
  const meta = (className: string) => (
    <p className={clsx("card-meta text-text-muted", className)}>
      <span>{study.meta.company}</span>
      <span className="card-meta-year">{study.meta.year}</span>
    </p>
  );

  return (
    <div className="group pt-10">
      {/* Company and years, quiet, so the title does the talking. Where they sit is a token. */}
      <div className="card-head" data-place={place}>
        {meta(onChips ? "md:hidden" : "")}
        <h3 className="card-title text-h2 text-text-primary">
          {study.title.split(/\s[—\u2014]\s/)[1] || study.title}
        </h3>
      </div>

      {/* AI tool badges (optional) — colorful gradient stroke reads as "AI" */}
      {study.aiTools && study.aiTools.length > 0 && (
        <div className="card-chips mt-(--card-badges-gap)">
          <div className="flex flex-wrap gap-10">
          {study.aiTools.map((tool) => (
            <span
              key={tool}
              className="px-10 py-5 text-small text-text-primary rounded-full"
              style={{
                background:
                  "linear-gradient(white, white) padding-box, var(--gradient-ai) border-box",
                border: "1.5px solid transparent",
              }}
            >
              {tool}
            </span>
          ))}
          </div>
          {onChips && meta("hidden md:block")}
        </div>
      )}

      {/* Bento media grid — each cell has its own bg, white gaps between */}
      <div className="mt-(--card-media-gap) grid grid-cols-1 md:grid-cols-2 gap-30">
        {layout === "phones" && (
          <div data-color={media[0].color} className="cutout md:col-span-2">
            <span className="grain" />
            {phonesLive && <InteractiveCue />}
            <div {...(!phonesLive && { tabIndex: 0, role: "group", "aria-label": "Screens, scroll sideways to see them all" })} className="flex snap-x gap-20 overflow-x-auto p-30 pt-80 md:gap-30 md:overflow-visible md:p-40 md:pt-100">
              {media.map((item) => (
                <div key={item.componentId} className="w-[82%] shrink-0 snap-center md:w-auto md:min-w-0 md:flex-1 md:shrink">
                  <BentoCell media={item} still={!phonesLive} />
                </div>
              ))}
            </div>
          </div>
        )}

        {layout === "side-by-side" && media.map((item, i) => {
          const isPhoneFrame =
            item.type === "component" &&
            item.componentId !== undefined &&
            PHONE_FRAMED_COMPONENTS.has(item.componentId);
          return (
            <div
              key={i}
              className={clsx(
                "cutout flex items-center justify-center",
                isPhoneFrame
                  ? "py-40 px-20"
                  : "px-20 py-30 h-[350px] md:h-[700px]",
              )}
            >
              <BentoCell media={item} still={!phonesLive} />
            </div>
          );
        })}

        {layout !== "side-by-side" && layout !== "phones" && (
          <div
            data-color={media[0].color}
            className={clsx("md:col-span-2 cutout", media[0].color ? "aspect-[10/7]" : media[0].componentId === "yonas-reel" ? "px-10 pt-20 md:px-20 md:pt-30" : media[0].frame === "desktop" ? "px-20 pt-30 md:px-40 md:pt-50" : media[0].frame ? "px-20 py-30 md:px-60 md:py-50" : "px-20 pt-10 md:px-30 md:pt-20 pb-0")}
          >
            {/* The booking tool is yours to click once its demo finishes */}
            {media[0].componentId === "yonas-reel" && live && <InteractiveCue />}
            <BentoCell media={media[0]} />
          </div>
        )}

        {/* Phones that belong together share one cell, side by side */}
        {layout === "hero-split" && media.length > 2 && media.slice(1).every((m) => m.frame === "phone") && (
          <div className="cutout flex items-center justify-center gap-30 px-20 py-30 md:col-span-2 md:gap-60 md:py-50">
            {media.slice(1).map((item) => <div key={item.src} className="w-[45%] max-w-[300px]"><Shot item={item} /></div>)}
          </div>
        )}

        {(layout === "hero-split" || layout === "hero-pair") && !(layout === "hero-split" && media.length > 2 && media.slice(1).every((m) => m.frame === "phone")) && media.slice(1).map((item) => (
          <div
            key={item.src ?? item.componentId}
            data-color={item.color}
            className={clsx(
              "cutout px-20 py-20 md:px-40 md:py-30",
              media.length === 2 && "md:col-span-2",
              layout === "hero-pair" ? "flex min-h-[430px] items-center justify-center" : media.length === 2 || (item.componentId && item.componentId in detailMap) ? "flex items-center justify-center py-30 md:py-50" : "flex h-[350px] items-center justify-center md:h-[700px]",
            )}
          >
            {item.color && <span className="grain" />}
            {item.type === "component" && <BentoCell media={item} />}
            {item.type === "video" && (
              <LazyVideo src={item.src || ""} className="w-full h-full object-contain rounded-lg" />
            )}
            {item.type === "image" && <Shot item={item} width={280} className="mx-auto object-contain rounded-lg h-full" />}
          </div>
        ))}

        {layout === "hero-hero" && media[1] && (
          <div className="md:col-span-2 cutout px-20 py-20 md:px-30 md:py-30 aspect-[3/1] flex items-center justify-center">
            <LazyVideo
              src={media[1].src || ""}
              className="object-contain"
              style={{
                transform: `scale(${media[1].scale ?? 1}) translateY(${media[1].translateY ?? 0}px)`,
                maxHeight: "100%",
                maxWidth: "100%",
              }}
            />
          </div>
        )}

        {layout === "hero-triple" && (
          <>
            {/* Mobile: 3 separate bento cells, one per screen */}
            <div className="md:hidden col-span-1 grid grid-cols-1 gap-30">
              {media.slice(1).map((item, i) => (
                <div
                  key={i}
                  data-color={item.color}
                  className="cutout py-30 px-20 flex items-center justify-center h-[350px]"
                >
                  <Shot item={item} width={140} className="h-full object-contain" />
                </div>
              ))}
            </div>
            {/* Tablet/desktop: grouped in one cell, three-up */}
            <div data-color={media[1].color} className="hidden md:block md:col-span-2 cutout py-40 px-30 overflow-hidden">
              <span className="grain" />
              <div className="flex items-center justify-center gap-40 h-[540px]">
                {media.slice(1).map((item, i) => (
                  <Shot key={i} item={item} width={228} className="h-full min-w-0 object-contain" />
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {study.outcomes && (
        <div className="mt-30">
          <Outcomes items={study.outcomes} />
        </div>
      )}

      <Link
        href={`/${study.slug}`}
        aria-label={`More details about ${study.meta.company}`}
        className="mt-20 inline-flex items-center gap-10 text-body font-bold text-accent-bold hover:underline"
      >
        More details
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M4 10H16M16 10L11 5M16 10L11 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Link>
    </div>
  );
}
