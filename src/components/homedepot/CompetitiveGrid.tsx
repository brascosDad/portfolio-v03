"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { Caption } from "../caption";

// Competitors' columns carry a stand-in label, blurred, so they read as deliberately hidden.
const PLATFORMS = ["Path to Pro", "Competitor A", "Competitor B", "Competitor C"];

// Dots are out of 3, ours first. `why` is the reason behind our own score, shown when
// you hover or focus it. Rows without one just show the dots.
const ROWS: { name: string; dots: number[]; why?: string }[] = [
  { name: "Navigation ease", dots: [2, 3, 3, 1], why: "Multiple entry points create confusion for first-time candidates." },
  { name: "Mobile experience", dots: [3, 2, 3, 2], why: "Mobile-first design handles the majority of candidate traffic well." },
  { name: "Custom profile", dots: [3, 1, 2, 2], why: "Detailed trade-specific fields give candidates a thorough profile." },
  { name: "Skills credentialing", dots: [1, 1, 1, 2], why: "A badge system exists, but nothing is verified by a third party." },
  { name: "Advanced search", dots: [2, 2, 3, 1], why: "Location and trade filters are there. Keyword search is limited." },
  { name: "Candidate visibility", dots: [1, 1, 2, 1], why: "Profiles are searchable, but never put in front of hiring pros." },
  { name: "Saved searches and alerts", dots: [1, 2, 2, 1], why: "No way to save a search or get alerts." },
  { name: "AI profile assist", dots: [0, 0, 0, 0], why: "No AI help at any step of building a profile." },
  { name: "Job posting validation", dots: [0, 0, 0, 0], why: "No ratings, hire history or company verification shown to candidates." },
];

const WORDS = ["None", "Limited", "Moderate", "Strong"];

function Dots({ filled }: { filled: number }) {
  if (!filled) return <span className="text-small font-bold text-accent">None</span>;
  return (
    <span role="img" aria-label={WORDS[filled]} className="flex gap-5">
      {[1, 2, 3].map((i) => (
        <span key={i} className={clsx("h-[10px] w-[10px] rounded-full bg-text-primary", i > filled && "opacity-15")} />
      ))}
    </span>
  );
}

export function CompetitiveGrid() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div>
      <div className="cutout p-20 md:p-30">
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-small text-text-primary">
            <thead>
              <tr>
                <th className="pr-20 pb-10 font-bold"><span className="sr-only">What we compared</span></th>
                {PLATFORMS.map((p, i) => (
                  <th key={p} className={clsx("px-10 pb-10 align-bottom font-bold", i === 0 && "rounded-t-sm bg-bg-primary")}>
                    {i === 0 ? p : <span className="inline-block select-none blur-[5px]">{p}</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map(({ name, dots, why }, r) => (
                <tr key={name} className="border-t border-text-primary/15">
                  <th scope="row" className="py-10 pr-20 align-top font-normal">
                    <span className="block font-bold">{name}</span>
                  </th>
                  {dots.map((d, i) => (
                    <td key={i} className={clsx("relative px-10 py-10", i === 0 && "bg-bg-primary", i === 0 && r === ROWS.length - 1 && "rounded-b-sm")}>
                      {i === 0 && why ? (
                        <button
                          type="button"
                          className="cursor-help"
                          aria-describedby={open === name ? `why-${r}` : undefined}
                          onPointerEnter={() => setOpen(name)}
                          onPointerLeave={() => setOpen(null)}
                          onFocus={() => setOpen(name)}
                          onBlur={() => setOpen(null)}
                        >
                          <Dots filled={d} />
                        </button>
                      ) : (
                        <Dots filled={d} />
                      )}
                      {i === 0 && why && open === name && (
                        <span id={`why-${r}`} role="tooltip" className="absolute left-0 top-full z-10 mt-5 w-[260px] rounded-sm bg-text-primary px-15 py-10 text-small text-bg-primary">
                          {why}
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-20 flex flex-wrap gap-x-20 gap-y-10 text-small text-text-muted" aria-hidden="true">
          {[3, 2, 1].map((n) => <span key={n} className="flex items-center gap-10"><Dots filled={n} />{WORDS[n]}</span>)}
          <span className="flex items-center gap-10"><span className="font-bold text-accent">None</span>Not offered</span>
        </div>
      </div>
      <Caption className="mt-20" label="Two gaps nobody filled.">
        AI help with profiles, and a way to check that a job is real.
      </Caption>
    </div>
  );
}
