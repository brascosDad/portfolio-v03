import Link from "next/link";
import { siteData } from "@/data/site";

// Sized and spaced from the text it follows: as tall as its small letters, and close to it
function ArrowUpRight() {
  return (
    <svg
      viewBox="1.75 1.75 8.5 8.5"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      className="ml-[0.2em] inline-block size-[0.45em] align-[0.12em]"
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

export function Nav() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-bg-primary/40 backdrop-blur-md border-b border-border/50">
      {/* The links only wrap when a visitor has enlarged their text */}
      <div className="flex items-center justify-between gap-10 page py-10 md:py-20">
        <Link href="/" className="flex shrink-0 items-center gap-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="Ernest Son" className="w-20 h-20 md:w-[24px] md:h-[24px] lg:w-[32px] lg:h-[32px]" />
        </Link>
        <div className="flex flex-wrap items-center justify-end gap-x-15 gap-y-15 min-[400px]:gap-x-20 md:gap-x-30 whitespace-nowrap text-small min-[360px]:text-body text-text-muted [text-box-trim:both] [text-box-edge:cap_alphabetic] lg:[text-box-trim:none]">
          <Link href="/about">About</Link>
          <a href={`mailto:${siteData.email}`}>
            Email
            <ArrowUpRight />
          </a>
          <a
            href={siteData.linkedIn}
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn
            <ArrowUpRight />
          </a>
          <a
            href={siteData.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Resume
            <ArrowUpRight />
          </a>
        </div>
      </div>
    </nav>
  );
}
