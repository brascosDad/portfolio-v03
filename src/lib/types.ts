export interface SiteData {
  name: string;
  title: string;
  bio: string;
  email: string;
  linkedIn: string;
  resumeUrl: string;
}

export interface CaseStudyMeta {
  company: string;
  role: string;
  projectType: string;
  year: string;
}

export interface CaseStudySection {
  heading: string;
  body: string;
  imageLabel?: string;
  imageSrc?: string;
  videoSrc?: string;
  // A prototype rebuilt in code from the video; the Tweak panel can still show the video
  videoRebuild?: "filter-scroll";
  quotes?: string[];
  portraitSrc?: string;
  images?: { src: string; label: string }[];
  imageCarousel?: {
    src: string;
    alt: string;
    selected?: boolean;
    caption?: { label: string; body: string };
  }[];
  // Show the carousel's pictures side by side in a row instead (Tweak can switch back)
  imageRow?: boolean;
  // "cover" (default) fills the slot and may crop; "contain" fits the
  // entire image with background padding so nothing is cropped.
  imageCarouselFit?: "cover" | "contain";
  customComponent?: string;
  // Default "stacked" renders heading + body + custom component vertically.
  // "side-by-side" renders the section in the same 2-col layout as regular
  // image/video sections, with the custom component as the media slot.
  customComponentLayout?: "stacked" | "side-by-side";
  subtitle?: string;
  bodyExtra?: string;
  // Renders a registered component between paragraphs of bodyExtra.
  // afterParagraph is the 0-indexed split position: 0 = after body, 1 = after
  // the first bodyExtra paragraph, etc.
  inlineComponent?: { id: string; afterParagraph: number };
  gateBlock?: { heading: string; body: string };
}

export interface BentoMediaItem {
  type: "video" | "image" | "placeholder" | "component";
  src?: string;
  alt?: string;
  scale?: number;
  translateY?: number;
  loopDelay?: number;
  componentId?: string;
  // Opens onto the project's own color instead of gray. One per card.
  color?: "homedepot" | "yonas" | "akqa" | "cardlytics" | "autotrader";
  // Shows a screen recording inside the device it ran on
  frame?: "laptop" | "desktop" | "phone" | "baked"; // baked: the recording already shows its device
}

export interface SolutionImage {
  src: string;
  label: string;
}

export interface Metric {
  value: string;
  label: string;
}

// One result on a home page card. "fewer" is for things you can count going away.
export interface Outcome {
  trend: "up" | "down" | "fewer";
  from: number;
  to: number;
  unit?: "percent" | "clock";
  outOf?: number; // a score: 4 out of 5 shows as a big 4 and a small /5
  label: string;
  note?: string;
}

/** The picture a case study opens with. One screen, or two or more phones. */
export interface CaseStudyOpener {
  color: "homedepot" | "yonas" | "akqa" | "cardlytics" | "autotrader";
  tilted?: boolean;
  shots: { src: string; width: number; height: number }[];
}

export interface CaseStudy {
  opener?: CaseStudyOpener;
  outcomes?: Outcome[];
  slug: string;
  title: string;
  subtitle: string;
  meta: CaseStudyMeta;
  eyebrow?: string;
  brief?: string;
  problem: string;
  outcome: string;
  problemPoints?: string[];
  outcomePoints?: string[];
  // Optional override for the bullets shown in the case study's Result
  // section. When omitted, the Result section falls back to outcomePoints.
  // Lets the home-page work card show a tight outcome summary while the
  // detail page lists fuller, longer-form result bullets.
  resultPoints?: string[];
  sections: CaseStudySection[];
  solutionHeading?: string;
  solutionBody?: string;
  solutionImages?: SolutionImage[];
  /** A live, coded version of the final design, in place of the images */
  solutionComponent?: string;
  metrics?: Metric[];
  solutionInsertIndex?: number;
  // When set, bentoMedia[0] renders between sections at this index
  // instead of after all sections.
  mediaInsertIndex?: number;
  bentoLayout?: "phones" | "hero-split" | "hero-pair" | "hero-hero" | "hero-triple" | "side-by-side";
  bentoMedia?: BentoMediaItem[];
  aiTools?: string[];
  nextSlug?: string;
  nextTitle?: string;
  ctaText?: string;
  ctaButtonLabel?: string;
  ctaButtonHref?: string;
}

export interface HardwareEntry {
  name: string;
  company: string;
  roles: string[];
  image: string;
  scale?: number;
  translateY?: number;
}

export interface Walkthrough {
  id: string;
  title: string;
  subtitle: string;
  /** Display length, e.g. "4:12". Update from the recorded Loom. */
  duration: string;
  /** Loom share id (the part after loom.com/share/). Empty until recorded. */
  loomId?: string;
  /** Our own copy of the video, under /public or a full address. Plays at once with sound
      in every browser; Safari won't start Loom's player without a second tap. */
  file?: string;
  /** Poster image under /public. Falls back to a plain surface. */
  poster?: string;
}
