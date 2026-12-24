"use client";

import { siteData } from "@/data/site";
import { caseStudySlugToAnalyticsId, trackCtaClick } from "@/lib/analytics";
import { ButtonLink } from "./button-link";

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
        <ButtonLink
          href={ctaButtonHref || `mailto:${siteData.email}`}
          onClick={handleCtaClick}
        >
          {ctaButtonLabel || "Email me"}
        </ButtonLink>
        {nextSlug ? (
          <ButtonLink
            href={`/${nextSlug}`}
            kind="secondary"
          >
            Next case study &rarr;
          </ButtonLink>
        ) : (
          <ButtonLink
            href="/"
            kind="secondary"
          >
            Back to home
          </ButtonLink>
        )}
      </div>
    </div>
  );
}
