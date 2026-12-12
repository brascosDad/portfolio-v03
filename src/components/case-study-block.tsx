"use client";

import { Fragment, useRef, useCallback, useState } from "react";
import dynamic from "next/dynamic";
import type { CaseStudySection } from "@/lib/types";
import { PlaceholderImage } from "./placeholder-image";
import { Lightbox } from "./lightbox";
import { AutoCarousel } from "./auto-carousel";
import { Caption } from "./caption";
import { useChoice } from "@/lib/use-choice";

// Renders body copy with minimal inline markup support. Splits on
// <em>…</em> tokens and produces real <em> elements so prose like
// "but not <em>where</em> in that experience" can emphasize a single
// word without promoting the whole body string to rich text.
function renderBody(text: string) {
  const parts = text.split(/(<em>[^<]*<\/em>)/g);
  return parts.map((part, i) => {
    const match = part.match(/^<em>([^<]*)<\/em>$/);
    if (match) {
      return (
        <em key={i} className="italic">
          {match[1]}
        </em>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

const FilterTileSpec = dynamic(() => import("./autotrader/FilterTileSpec").then((m) => m.FilterTileSpec));
const FilterScroll = dynamic(() => import("./autotrader/FilterScroll").then((m) => m.FilterScroll));
const CompetitiveGrid = dynamic(
  () => import("./homedepot/CompetitiveGrid").then((m) => m.CompetitiveGrid),
);
const SprintStructure = dynamic(
  () => import("./homedepot/SprintStructure").then((m) => m.SprintStructure),
);
const PrototypesShowcase = dynamic(
  () => import("./homedepot/PrototypesShowcase").then((m) => m.PrototypesShowcase),
);
const OnboardingWireframes = dynamic(
  () => import("./homedepot/OnboardingWireframes").then((m) => m.OnboardingWireframes),
);
const YearsHood = dynamic(
  () => import("./homedepot/YearsHood").then((m) => m.YearsHood),
);
const JourneyMaps = dynamic(
  () => import("./yonas-media/JourneyMaps").then((m) => m.JourneyMaps),
);
const YonasMvpTable = dynamic(
  () => import("./yonas-media/YonasMvpTable").then((m) => m.YonasMvpTable),
);

const customComponentMap: Record<string, React.ComponentType> = {
  "competitive-grid": CompetitiveGrid,
  "filter-tile-spec": FilterTileSpec,
  "sprint-structure": SprintStructure,
  "prototypes": PrototypesShowcase,
  "years-hood": YearsHood,
  "journey-maps": JourneyMaps,
  "yonas-mvp-table": YonasMvpTable,
};

const inlineComponentMap: Record<string, React.ComponentType> = {
  "onboarding-wireframes": OnboardingWireframes,
};

interface CaseStudyBlockProps {
  section: CaseStudySection;
  index: number;
}

export function CaseStudyBlock({ section, index }: CaseStudyBlockProps) {
  const isReversed = index % 2 !== 0;
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState<{ src: string; alt: string } | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  // Sketches side by side in a row (default), or the old crossfade carousel
  const sketchRow = useChoice("--sketches", "row") === "row";

  const handleEnded = useCallback(() => {
    if (videoRef.current) {
      setTimeout(() => {
        videoRef.current?.play();
      }, 1000);
    }
  }, []);

  const openLightbox = (src: string, alt: string) => {
    setLightboxSrc({ src, alt });
    setLightboxOpen(true);
  };

  // Custom component layout: full-width stacked
  if (section.customComponent) {
    const CustomComponent = customComponentMap[section.customComponent];

    const textColumn = (maxWidthClass: string) => (
      <>
        {section.subtitle && (
          <p className="text-body text-text-secondary italic mb-5">
            {section.subtitle}
          </p>
        )}
        <h3 className="text-h2 text-text-primary">
          {section.heading}
        </h3>
        {/* Paragraphs keep their measure; a piece set between them runs the full width */}
        {(() => {
          const inline = section.inlineComponent;
          const InlineComponent = inline ? inlineComponentMap[inline.id] : undefined;
          const paragraphs = [section.body, ...(section.bodyExtra ? section.bodyExtra.split(/\n\n+/) : [])];
          const cut = InlineComponent && inline ? Math.min(inline.afterParagraph + 1, paragraphs.length) : paragraphs.length;
          const text = (list: string[], first: boolean) => list.length > 0 && (
            <div className={`${first ? "mt-15" : ""} ${maxWidthClass}`}>
              {list.map((para, i) => (
                <p key={i} className={`${i ? "mt-15 " : ""}text-body text-text-muted`}>{renderBody(para)}</p>
              ))}
            </div>
          );
          return (
            <>
              {text(paragraphs.slice(0, cut), true)}
              {InlineComponent && <InlineComponent />}
              {text(paragraphs.slice(cut), false)}
            </>
          );
        })()}
        {section.gateBlock && (
          <div className="mt-40 cutout p-20 md:p-30 flex items-start gap-15">
            <svg className="w-[20px] h-[20px] text-text-muted flex-shrink-0 mt-0" viewBox="0 0 16 16" fill="none">
              <rect x="2" y="7" width="12" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
              <path d="M5 7V5a3 3 0 016 0v2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
            <div>
              <p className="text-body font-bold text-text-primary">
                {section.gateBlock!.heading}
              </p>
              <p className="mt-10 text-small text-text-muted">
                {section.gateBlock!.body}
              </p>
            </div>
          </div>
        )}
      </>
    );

    return (
      <div>
        {textColumn("max-w-[65ch]")}
        {CustomComponent && (
          <div className="mt-30">
            <CustomComponent />
          </div>
        )}
      </div>
    );
  }

  // Text-only path: section provides no media, so render full-width
  // prose instead of a 2-col layout with an empty right column.
  const hasMedia =
    !!section.imageSrc ||
    !!section.videoSrc ||
    !!section.imageLabel ||
    (section.images && section.images.length > 0) ||
    (section.imageCarousel && section.imageCarousel.length > 0) ||
    (section.quotes && section.quotes.length > 0);

  if (!hasMedia) {
    const extraParagraphs = section.bodyExtra ? section.bodyExtra.split(/\n\n+/) : [];
    return (
      <div>
        <h3 className="text-h2 text-text-primary">
          {section.heading}
        </h3>
        <p className="mt-10 max-w-[65ch] text-body text-text-muted">
          {renderBody(section.body)}
        </p>
        {extraParagraphs.map((para, i) => (
          <p
            key={i}
            className="mt-15 max-w-[65ch] text-body text-text-muted"
          >
            {renderBody(para)}
          </p>
        ))}
      </div>
    );
  }

  // Standard 2-column alternating layout
  const renderMedia = () => {
    // Quote block with portrait
    if (section.quotes && section.quotes.length > 0) {
      return (
        <div className="cutout flex items-center gap-20 px-30 pt-30 pb-0 min-h-[200px] md:min-h-[260px]">
          <div className="flex-1 flex flex-col gap-15 pb-30 z-10">
            {section.quotes.map((quote, i) => (
              <p
                key={i}
                className="text-h2 text-text-primary"
              >
                {quote}
              </p>
            ))}
          </div>
          {section.portraitSrc && (
            <div className="w-[100px] md:w-[120px] flex-shrink-0 self-end">
              <img
                src={section.portraitSrc}
                alt=""
                className="w-full block"
                style={{ mixBlendMode: "multiply", transform: "translateY(10px)" }}
              />
            </div>
          )}
        </div>
      );
    }

    // A prototype rebuilt in code from its video
    if (section.videoRebuild === "filter-scroll") {
      return (
        <div className="cutout flex items-center justify-center px-20 py-30 md:py-40">
          <FilterScroll video={section.videoSrc} />
        </div>
      );
    }

    // Video block
    if (section.videoSrc) {
      return (
        <div className="cutout flex items-center justify-center px-20 py-30 md:py-40">
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="h-[420px] w-auto max-w-full object-contain md:h-[560px]"
            onEnded={handleEnded}
          >
            <source src={section.videoSrc} />
          </video>
        </div>
      );
    }

    // Sketches side by side, each in its own cutout, its caption under it
    if (section.imageCarousel && section.imageCarousel.length > 0 && section.imageRow && sketchRow) {
      return (
        <div className="grid grid-cols-1 gap-30 md:grid-cols-3 md:gap-20">
          {section.imageCarousel.map((img) => (
            <figure key={img.src} className="m-0">
              <button type="button" className="cutout block w-full cursor-zoom-in p-15" onClick={() => { setLightboxSrc({ src: img.src, alt: img.alt }); setLightboxOpen(true); }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.src} alt={img.alt} loading="lazy" className="relative aspect-[4/5] w-full object-contain mix-blend-multiply" />
              </button>
              {img.caption && <Caption className="mt-15" label={img.caption.label}>{img.caption.body}</Caption>}
            </figure>
          ))}
        </div>
      );
    }

    // Auto-playing crossfade carousel
    if (section.imageCarousel && section.imageCarousel.length > 0) {
      return (
        <AutoCarousel
          images={section.imageCarousel}
          aspectClass="aspect-[4/5] md:aspect-[16/9]"
          fit={section.imageCarouselFit ?? "cover"}
        />
      );
    }

    // Multiple images grid
    if (section.images && section.images.length > 0) {
      return (
        <div className="grid gap-10 md:grid-cols-2">
          {section.images.map((img) => (
            <button
              key={img.src}
              onClick={() => openLightbox(img.src, img.label)}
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
      );
    }

    // Single image
    if (section.imageSrc) {
      return (
        <button
          onClick={() => openLightbox(section.imageSrc!, section.imageLabel || "")}
          className="w-full cutout cursor-zoom-in"
        >
          <img
            src={section.imageSrc}
            alt={section.imageLabel || ""}
            className="w-full object-contain"
          />
        </button>
      );
    }

    // Placeholder fallback
    return (
      <PlaceholderImage
        label={section.imageLabel ?? "Image"}
        aspect="video"
      />
    );
  };

  // One column: the words, short now, then the picture at full width
  return (
    <>
      <div>
        <h3 className="text-h2 text-text-primary">
          {section.heading}
        </h3>
        <p className="mt-10 max-w-[65ch] text-body text-text-muted">
          {renderBody(section.body)}
        </p>
        <div className="mt-30">
          {renderMedia()}
        </div>
      </div>
      {lightboxOpen && lightboxSrc && (
        <Lightbox
          src={lightboxSrc.src}
          alt={lightboxSrc.alt}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </>
  );
}
