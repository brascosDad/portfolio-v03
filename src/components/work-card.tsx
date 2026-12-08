"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { clsx } from "clsx";
import type { CaseStudy, BentoMediaItem } from "@/lib/types";
import { Outcomes } from "./outcomes";
import { PlaceholderImage } from "./placeholder-image";
import { BookingSheet } from "./yonas-media/BookingSheet";
import { ReelPoster } from "./yonas-media/reel/ReelPoster";
import { TOKENS_CHANGED } from "@/lib/tokens";
import { useIsLg } from "@/lib/use-is-lg";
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
const YonasStatic = dynamic(
  () => import("./yonas-media/reel").then((m) => m.YonasStatic),
  { ssr: false, loading: () => <ReelPoster /> },
);

function YonasBentoView() {
  const isLg = useIsLg();
  const [reel, setReel] = useState(false);
  useEffect(() => {
    const read = () => setReel(getComputedStyle(document.documentElement).getPropertyValue("--yonas").trim() === "reel");
    read();
    addEventListener(TOKENS_CHANGED, read);
    return () => removeEventListener(TOKENS_CHANGED, read);
  }, []);
  if (!reel) return <BookingSheet />;
  // SSR and below-lg viewports get the static snapshot so there's no
  // wasted animation work on mobile and no layout shift on swap.
  return isLg === true ? <YonasReel /> : <YonasStatic />;
}

const componentMap: Record<string, React.ComponentType> = {
  "apply-flow": ApplyFlowPrototype,
  "profile-builder": ProfileBuilderPrototype,
};

const PHONE_FRAMED_COMPONENTS = new Set(["apply-flow", "profile-builder"]);

const PHONE_W = 390 + 16;
const PHONE_H = 780 + 16;

interface WorkCardProps {
  study: CaseStudy;
}

function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative rounded-phone bg-text-primary p-10">
      <div
        className="relative rounded-phone-screen overflow-hidden bg-white"
        style={{ width: 390, height: 780 }}
      >
        <div className="absolute top-[10px] left-1/2 -translate-x-1/2 w-[120px] h-[32px] bg-black rounded-full z-10" />
        {children}
      </div>
    </div>
  );
}

function ResponsivePhone({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const available = el.clientWidth;
      setScale(Math.min(1, available / PHONE_W));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full flex justify-center">
      <div
        style={{
          width: Math.round(PHONE_W * scale),
          height: Math.round(PHONE_H * scale),
        }}
      >
        <div
          className="origin-top-left"
          style={{
            width: PHONE_W,
            height: PHONE_H,
            transform: scale < 1 ? `scale(${scale})` : undefined,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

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
    <video
      ref={videoRef}
      autoPlay
      loop={!media.loopDelay}
      muted
      playsInline
      className={className}
      style={style}
      onEnded={media.loopDelay ? handleEnded : undefined}
    >
      <source src={media.src || ""} />
    </video>
  );
}

function BentoCell({ media }: { media: BentoMediaItem }) {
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

    const Component = componentMap[media.componentId];
    if (!Component) return <PlaceholderImage label={media.alt || "Component"} aspect="video" />;

    if (PHONE_FRAMED_COMPONENTS.has(media.componentId)) {
      return (
        <ResponsivePhone>
          <div onClick={() => trackPrototypeInteraction("homedepot")}>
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
  const layout = study.bentoLayout || "hero-split";
  const media = study.bentoMedia || [
    { type: "placeholder" as const, alt: study.meta.company },
    { type: "placeholder" as const, alt: "Detail" },
    { type: "placeholder" as const, alt: "Detail" },
  ];

  return (
    <div className="group pt-10">
      <p className="text-body text-text-primary">
        <span className="font-bold">{study.meta.company}</span>
        <span className="text-text-muted">, {study.meta.year}</span>
      </p>

      <h3 className="mt-(--card-title-gap) text-h2 text-text-primary">
        {study.title.split(/\s[—\u2014]\s/)[1] || study.title}
      </h3>

      {/* AI tool badges (optional) — colorful gradient stroke reads as "AI" */}
      {study.aiTools && study.aiTools.length > 0 && (
        <div className="mt-(--card-badges-gap) flex flex-wrap gap-10">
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
      )}

      {/* Bento media grid — each cell has its own bg, white gaps between */}
      <div className="mt-(--card-media-gap) grid grid-cols-1 md:grid-cols-2 gap-30">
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
              <BentoCell media={item} />
            </div>
          );
        })}

        {layout !== "side-by-side" && (
          <div className="md:col-span-2 cutout px-10 pt-10 md:px-30 md:pt-30 pb-0">
            <BentoCell media={media[0]} />
          </div>
        )}

        {layout === "hero-split" && media[1] && media[2] && (
          <>
            <div className="cutout px-20 py-20 md:px-40 md:py-30 h-[350px] md:h-[700px] overflow-hidden">
              <img
                src={media[1].src || ""}
                alt={media[1].alt || ""}
                className="mx-auto object-contain rounded-lg h-full"
              />
            </div>
            <div className="cutout px-20 py-20 md:px-40 md:py-30 h-[350px] md:h-[700px] overflow-hidden">
              <video
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-contain rounded-lg"
              >
                <source src={media[2].src || ""} />
              </video>
            </div>
          </>
        )}

        {layout === "hero-hero" && media[1] && (
          <div className="md:col-span-2 cutout px-20 py-20 md:px-30 md:py-30 aspect-[3/1] flex items-center justify-center">
            <video
              autoPlay
              loop
              muted
              playsInline
              className="object-contain"
              style={{
                transform: `scale(${media[1].scale ?? 1}) translateY(${media[1].translateY ?? 0}px)`,
                maxHeight: "100%",
                maxWidth: "100%",
              }}
            >
              <source src={media[1].src || ""} />
            </video>
          </div>
        )}

        {layout === "hero-triple" && (
          <>
            {/* Mobile: 3 separate bento cells, one per screen */}
            <div className="md:hidden col-span-1 grid grid-cols-1 gap-30">
              {media.slice(1).map((item, i) => (
                <div
                  key={i}
                  className="cutout py-30 px-20 flex items-center justify-center h-[350px]"
                >
                  <img
                    src={item.src || ""}
                    alt={item.alt || ""}
                    className="h-full object-contain"
                  />
                </div>
              ))}
            </div>
            {/* Tablet/desktop: grouped in one cell, three-up */}
            <div className="hidden md:block md:col-span-2 cutout py-40 px-30 overflow-hidden">
              <div className="flex items-center justify-center gap-20 h-[500px]">
                {media.slice(1).map((item, i) => (
                  <img
                    key={i}
                    src={item.src || ""}
                    alt={item.alt || ""}
                    className="h-full min-w-0 object-contain"
                  />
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
        className="mt-20 inline-flex items-center gap-10 text-body font-bold text-accent hover:underline"
      >
        More details
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M4 10H16M16 10L11 5M16 10L11 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Link>
    </div>
  );
}
