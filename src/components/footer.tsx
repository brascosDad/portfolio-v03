"use client";

import { siteData } from "@/data/site";
import { trackCtaClick } from "@/lib/analytics";
import { ButtonLink } from "./button-link";

function ArrowUpRight() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="inline-block ml-5"
    >
      <path
        d="M3.5 2.5H9.5V8.5M9.5 2.5L2.5 9.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="footer page pt-20 pb-10">
      <div className="footer-ask">
        <h2 className="text-h2 text-text-primary">
          Let&apos;s work together
        </h2>
        <p className="mt-10 max-w-lg text-body text-text-muted">
          Do you have a problem you need to solve or a creative idea you need to bring to fruition? Let&apos;s talk!
        </p>
        <ButtonLink
          href={`mailto:${siteData.email}`}
          onClick={() => trackCtaClick("home")}
          className="mt-30"
        >
          Send me an email
          <ArrowUpRight />
        </ButtonLink>
      </div>
      <div className="footer-end mt-160 text-small text-text-muted">
        <p>&copy; {new Date().getFullYear()} {siteData.name}</p>
      </div>
    </footer>
  );
}
