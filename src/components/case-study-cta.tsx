"use client";

import Link from "next/link";
import { siteData } from "@/data/site";
import { caseStudySlugToAnalyticsId, trackCtaClick } from "@/lib/analytics";

interface CaseStudyCtaProps {
  caseStudySlug: string;
  nextSlug?: string;
  nextTitle?: string;
  ctaText?: string;
  ctaButtonLabel?: string;
  ctaButtonHref?: string;
}

export function CaseStudyCta({ caseStudySlug, nextSlug, nextTitle, ctaText, ctaButtonLabel, ctaButtonHref }: CaseStudyCtaProps) {
  const handleCtaClick = () => {
    trackCtaClick(caseStudySlugToAnalyticsId(caseStudySlug));
  };
  return (
    <div className="mt-80 border-t border-border pt-40">
      {ctaText ? (
        <p className="text-body text-text-muted">
          {ctaText}
        </p>
      ) : (
        <>
          <h3 className="text-h2 text-text-primary">
            Want to hear more?
          </h3>
          <p className="mt-5 text-body text-text-muted">
            Let&apos;s talk.
          </p>
        </>
      )}
      <div className="mt-20 flex gap-10">
        <a
          href={ctaButtonHref || `mailto:${siteData.email}`}
          onClick={handleCtaClick}
          className="inline-flex items-center rounded-sm bg-accent-bold px-20 py-10 text-body font-bold text-white transition-colors hover:bg-accent-bold-hover"
        >
          {ctaButtonLabel || "Email me"}
        </a>
        {nextSlug ? (
          <Link
            href={`/${nextSlug}`}
            className="inline-flex items-center rounded-sm border border-border px-20 py-10 text-body font-bold text-text-primary transition-colors hover:bg-bg-secondary"
          >
            Next case study &rarr;
          </Link>
        ) : (
          <Link
            href="/"
            className="inline-flex items-center rounded-sm border border-border px-20 py-10 text-body font-bold text-text-primary transition-colors hover:bg-bg-secondary"
          >
            Back to home
          </Link>
        )}
      </div>
    </div>
  );
}
