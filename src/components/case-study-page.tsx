"use client";

import { useRef, useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { clsx } from "clsx";
import type { CaseStudy, BentoMediaItem } from "@/lib/types";
import { CaseStudyMeta } from "./case-study-meta";
import { CaseStudyTitle } from "./case-study-title";
import { CaseStudyResults } from "./case-study-results";
import { CaseStudyBlock } from "./case-study-block";
import { CaseStudyCta } from "./case-study-cta";
import { Lightbox } from "./lightbox";
import { ReelPoster } from "./yonas-media/reel/ReelPoster";
import { useCanPlay } from "@/lib/use-can-play";
import { Caption } from "./caption";
import { caseStudySlugToAnalyticsId, trackPrototypeInteraction, trackScrollDepth } from "@/lib/analytics";

// Coded versions of a final design, sharp at any size
const SOLUTIONS: Record<string, React.ComponentType> = {
  "validation-queue": dynamic(() => import("./cardlytics/ValidationQueue").then((m) => m.ValidationQueue)),
  "cancel-flow": dynamic(() => import("./akqa/CancelFlow").then((m) => m.CancelFlow)),
};

const YonasPrototype = dynamic(
  () => import("./yonas-media/reel").then((m) => m.YonasPrototype),
  { ssr: false, loading: () => <ReelPoster /> },
);
const YonasStatic = dynamic(
  () => import("./yonas-media/reel").then((m) => m.YonasStatic),
  { ssr: false, loading: () => <ReelPoster /> },
);

interface CaseStudyPageProps {
  study: CaseStudy;
}

function MediaBlock({ media, label }: { media: BentoMediaItem; label?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canPlay = useCanPlay();

  const handleEnded = useCallback(() => {
    if (media.loopDelay && videoRef.current) {
      setTimeout(() => {
        videoRef.current?.play();
      }, media.loopDelay);
    }
  }, [media.loopDelay]);

  const Solution = media.type === "component" && media.componentId ? SOLUTIONS[media.componentId] : undefined;
  if (Solution) {
    return (
      <div className="cutout px-20 py-30 md:px-60 md:py-50">
        <Solution />
      </div>
    );
  }

  if (media.type === "component" && media.componentId === "yonas-reel") {
    // Where there isn't room to use it, the interactive prototype is replaced
    // with a frozen, non-interactive snapshot of the tool — same aspect,
    // same chrome, no layout shift. Interactivity reads poorly on small
    // screens and the reel is meant to be explored, not pecked at.
    const showInteractive = canPlay === "live";
    return (
      <div>
        <div
          className="overflow-hidden rounded-md border-[15px] border-device bg-device"
          onClick={() => trackPrototypeInteraction("yonas")}
        >
          {showInteractive ? <YonasPrototype /> : <YonasStatic />}
        </div>
        {label && (
          <Caption label={showInteractive ? "Live prototype." : "Final prototype."} className="mt-15">
            {showInteractive ? label : canPlay === "widen" ? "Widen the window to click around." : "Open this on a computer to click around."}
          </Caption>
        )}
      </div>
    );
  }

  if (media.type === "video" && media.src) {
    const hasTransform = media.scale || media.translateY;
    return (
      <div>
        <div className="cutout flex flex-col items-center justify-center px-30 pt-20 pb-20">
          <div className="overflow-hidden aspect-video w-full">
            <video
              ref={videoRef}
              autoPlay
              loop={!media.loopDelay}
              muted
              playsInline
              className="w-full object-cover"
              style={hasTransform ? {
                transform: `scale(${media.scale ?? 1}) translateY(${media.translateY ?? 0}px)`,
              } : undefined}
              onEnded={media.loopDelay ? handleEnded : undefined}
            >
              <source src={media.src} />
            </video>
          </div>
        </div>
        {label && (
          <Caption className="mt-15">{label}</Caption>
        )}
      </div>
    );
  }

  if (media.type === "image" && media.src) {
    return (
      <div className="cutout px-30 py-20">
        <img
          src={media.src}
          alt={media.alt || ""}
          className="mx-auto object-contain rounded-lg"
        />
      </div>
    );
  }

  return null;
}

function MvpToReelDivider() {
  return (
    <div className="flex items-center justify-between gap-15 py-5">
      <span className="text-eyebrow uppercase whitespace-nowrap text-text-secondary">
        Initial build <span className="text-text-muted">↑</span>
      </span>
      <div className="flex-1 h-px bg-border" />
      <span className="text-eyebrow uppercase whitespace-nowrap text-text-secondary">
        <span className="text-text-muted">↓</span> Final prototype
      </span>
    </div>
  );
}

export function CaseStudyPage({ study }: CaseStudyPageProps) {
  const [lightboxSrc, setLightboxSrc] = useState<{ src: string; alt: string } | null>(null);
  const sentinel50Ref = useRef<HTMLDivElement | null>(null);
  const sentinel90Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const analyticsId = caseStudySlugToAnalyticsId(study.slug);
    const targets = new Map<Element, 50 | 90>();
    if (sentinel50Ref.current) targets.set(sentinel50Ref.current, 50);
    if (sentinel90Ref.current) targets.set(sentinel90Ref.current, 90);
    if (targets.size === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const depth = targets.get(entry.target);
          if (depth === undefined) continue;
          trackScrollDepth(analyticsId, depth);
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0 },
    );
    targets.forEach((_, el) => observer.observe(el));
    return () => observer.disconnect();
  }, [study.slug]);

  // Split title on " — " or " \u2014 " (em dash)
  const displayTitle = (study.title.split(/\s[—\u2014]\s/)[1] || study.title).replace(/-/g, "-\u2060"); // never break "13-Minute" at its hyphen

  // On a phone, one line each instead of labeled rows, so who it was for, my part and what
  // came of it stay together
  const title = (
    <>
      <p className="text-small text-text-secondary">
        {study.meta.company}<span className="md:hidden"> · {study.meta.year}</span>
      </p>
      <h1 className="mt-5 text-h1 text-text-primary text-balance md:mt-10">{displayTitle}</h1>
      <p className="mt-5 text-body text-text-muted md:hidden">{study.meta.role}</p>
      <div className="mt-30 hidden md:block">
        <CaseStudyMeta meta={study.meta} />
      </div>
      {study.outcomes && <CaseStudyResults items={study.outcomes} />}
    </>
  );

  return (
    <div className="case-study relative">
      {/* Scroll-depth sentinels — absolutely positioned at 50% and 90%
          of this wrapper's total height. IntersectionObserver fires
          once when each enters the viewport. */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-0 w-px h-px"
        style={{ top: "50%" }}
        ref={sentinel50Ref}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-0 w-px h-px"
        style={{ top: "90%" }}
        ref={sentinel90Ref}
      />
      {/* Header */}
      {study.picture && <CaseStudyTitle picture={study.picture}>{title}</CaseStudyTitle>}
      <section className={clsx("page", study.picture ? "pt-30 md:pt-60" : "pt-100 md:pt-120 lg:pt-160")}>
        {!study.picture && title}

        {/* The Brief */}
        {study.brief && (
          <div className={clsx(!study.picture && "mt-30 md:mt-60")}>
            <h2 className="text-h2 text-text-primary">
              The Brief
            </h2>
            <div className="mt-10 space-y-15">
              {study.brief.split(/\n\n+/).map((para, i) => (
                <p key={i} className="text-body text-text-muted">
                  {para}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Divider */}
        <hr className="mt-40 border-border" />
      </section>

      {/* Content sections — alternating image + text */}
      <section className="page py-60">
        {(() => {
          const insertIdx = study.solutionInsertIndex ?? study.sections.length;
          const preSections = study.sections.slice(0, insertIdx);
          const postSections = study.sections.slice(insertIdx);
          const mediaIdx = study.mediaInsertIndex;
          const heroMedia = study.bentoMedia?.[0];
          const heroMediaLabel =
            heroMedia?.type === "component" && heroMedia.componentId === "yonas-reel"
              ? "Go ahead, click around."
              : "The final design.";

          const renderSections = (sections: typeof study.sections, baseIndex: number) => {
            if (mediaIdx === undefined || !heroMedia) {
              return sections.map((section, i) => (
                <CaseStudyBlock key={section.heading} section={section} index={baseIndex + i} />
              ));
            }
            const out: React.ReactNode[] = [];
            const isYonasReel =
              heroMedia.type === "component" && heroMedia.componentId === "yonas-reel";
            sections.forEach((section, i) => {
              const absoluteIdx = baseIndex + i;
              if (absoluteIdx === mediaIdx) {
                if (isYonasReel) {
                  out.push(<MvpToReelDivider key="__media-insert-divider__" />);
                }
                out.push(
                  <MediaBlock
                    key="__media-insert__"
                    media={heroMedia}
                    label={heroMediaLabel}
                  />,
                );
              }
              out.push(
                <CaseStudyBlock key={section.heading} section={section} index={absoluteIdx} />,
              );
            });
            if (mediaIdx === baseIndex + sections.length) {
              if (isYonasReel) {
                out.push(<MvpToReelDivider key="__media-insert-divider-tail__" />);
              }
              out.push(
                <MediaBlock
                  key="__media-insert-tail__"
                  media={heroMedia}
                  label={heroMediaLabel}
                />,
              );
            }
            return out;
          };

          return (
            <>
              <div className="space-y-60">
                {renderSections(preSections, 0)}
              </div>

              {/* Solution section (optional) */}
              {study.solutionHeading && study.solutionBody && (
                <div className="mt-60">
                  <h3 className="text-h2 text-text-primary">
                    {study.solutionHeading}
                  </h3>
                  <p className="mt-10 text-body text-text-muted">
                    {study.solutionBody}
                  </p>
                  {study.solutionComponent && SOLUTIONS[study.solutionComponent] && (
                    <div className="mt-30 cutout px-20 py-30 md:px-60 md:py-50">
                      {(() => { const Solution = SOLUTIONS[study.solutionComponent!]; return <Solution />; })()}
                    </div>
                  )}
                  {study.solutionImages && study.solutionImages.length > 0 && (
                    <div className={`mt-30 grid gap-20 ${study.solutionImages.length > 1 ? "md:grid-cols-2" : "grid-cols-1"}`}>
                      {study.solutionImages.map((img) => (
                        <button
                          key={img.src}
                          onClick={() => setLightboxSrc({ src: img.src, alt: img.label })}
                          className="cutout cursor-zoom-in"
                        >
                          <img
                            src={img.src}
                            alt={img.label}
                            className="w-full object-contain"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {postSections.length > 0 && (
                <div className="mt-60 space-y-60">
                  {renderSections(postSections, insertIdx)}
                </div>
              )}
            </>
          );
        })()}

        {/* Animation / video block (only if no solution section AND no inline media insert) */}
        {!study.solutionHeading && study.mediaInsertIndex === undefined && study.bentoMedia && study.bentoMedia.length > 0 && (
          <div className="mt-60">
            <MediaBlock
              media={study.bentoMedia[0]}
              label={
                study.bentoMedia[0].type === "component" && study.bentoMedia[0].componentId === "yonas-reel"
                  ? "Go ahead, click around."
                  : "The final design."
              }
            />
          </div>
        )}

        {/* The Result block */}
        <div className="mt-60 cutout p-30">
          <h2 className="text-h2 text-text-primary">
            The Result
          </h2>
          {study.metrics ? (
            <div className="mt-20 flex gap-40 md:gap-60">
              {study.metrics.map((metric) => (
                <div key={metric.label} className="flex flex-col gap-5">
                  <span className="text-h2 text-text-primary">
                    {metric.value}
                  </span>
                  <span className="text-small text-text-muted">
                    {metric.label}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-10 space-y-10">
              {(study.resultPoints || study.outcomePoints || [study.outcome]).map((point, i) => (
                <p key={i} className="text-body text-text-muted">
                  {point}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* CTA */}
        <CaseStudyCta
          caseStudySlug={study.slug}
          nextSlug={study.nextSlug}
          nextTitle={study.nextTitle}
          ctaText={study.ctaText}
          ctaButtonLabel={study.ctaButtonLabel}
          ctaButtonHref={study.ctaButtonHref}
        />
      </section>

      {lightboxSrc && (
        <Lightbox
          src={lightboxSrc.src}
          alt={lightboxSrc.alt}
          onClose={() => setLightboxSrc(null)}
        />
      )}
    </div>
  );
}
