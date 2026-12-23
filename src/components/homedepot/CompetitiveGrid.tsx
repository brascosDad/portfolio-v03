"use client";

import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";
import { Caption } from "../caption";

// Competitors' columns carry a stand-in label, blurred, so they read as deliberately hidden.
const PLATFORMS = ["Path to Pro", "Competitor A", "Competitor B", "Competitor C"];

// Dots are out of 3, ours first. `why` is the reason behind our own score.
const ROWS: { name: string; dots: number[]; why: string }[] = [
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

// For the competitors, what each score means on each measure. Written from the scores
// alone, so they say what the rating stands for, not anything about a real product.
const MEANS: Record<string, string[]> = {
  "Navigation ease": ["", "Hard to find your way back to a job.", "A couple of routes in, mostly clear.", "One clear path from search to apply."],
  "Mobile experience": ["", "Desktop pages, shrunk down.", "Works on a phone, with some squeeze.", "Built for the phone first."],
  "Custom profile": ["", "Name and résumé, little else.", "A standard profile with a few trade fields.", "Room to describe each trade."],
  "Skills credentialing": ["", "Self-reported only.", "Lists certifications; some are checked.", "Certifications checked by someone else."],
  "Advanced search": ["", "Basic keyword search.", "Filters by trade and distance.", "Filters by trade, distance and keywords."],
  "Candidate visibility": ["", "Hard for employers to find you.", "Employers can search profiles.", "Profiles are put in front of employers."],
  "Saved searches and alerts": ["", "Nothing saved between visits.", "Saves searches; alerts are limited.", "Saves searches and sends alerts."],
  "AI profile assist": ["No AI help offered.", "", "", ""],
  "Job posting validation": ["No checks shown on postings.", "", "", ""],
};

const WORDS = ["None", "Limited", "Moderate", "Strong"];
const STEP = 3400; // ms on each column when nobody's choosing
const AWAY = 12000; // after a click, how long it waits before moving on by itself

function Dots({ filled }: { filled: number }) {
  // Ink, not orange: orange text this small doesn't pass contrast on white
  if (!filled) return <span className="text-small font-bold text-text-primary">None</span>;
  return (
    <span role="img" aria-label={WORDS[filled]} className="flex gap-5">
      {[1, 2, 3].map((i) => (
        <span key={i} className={clsx("h-[10px] w-[10px] rounded-full bg-text-primary", i > filled && "opacity-15")} />
      ))}
    </span>
  );
}

// A phone has no room for four columns and their notes. It gets the whole answer at a
// glance instead: our score beside the best of the other three. Nothing scrolls or moves.
function ScoresAtAGlance() {
  const gap = (dots: number[]) => dots.every((d) => !d);
  const line = (r: (typeof ROWS)[number]) => (
    <tr key={r.name} className="border-t border-text-primary/15">
      <th scope="row" className="py-10 pr-10 font-bold">{r.name}</th>
      <td className="px-10 py-10"><Dots filled={r.dots[0]} /></td>
      <td className="py-10 pl-10"><Dots filled={Math.max(...r.dots.slice(1))} /></td>
    </tr>
  );
  return (
    <div className="cutout p-20 md:hidden">
      <table className="w-full text-left text-small text-text-primary">
        <thead>
          <tr className="align-bottom">
            <th scope="col" className="pb-10"><span className="sr-only">What we compared</span></th>
            <th scope="col" className="px-10 pb-10 font-bold">Path to Pro</th>
            <th scope="col" className="pb-10 pl-10 font-bold">Best of three rivals</th>
          </tr>
        </thead>
        <tbody>{ROWS.filter((r) => !gap(r.dots)).map(line)}</tbody>
        <tbody className="bg-bg-primary [&_td:last-child]:pr-10 [&_th]:pl-10">{ROWS.filter((r) => gap(r.dots)).map(line)}</tbody>
      </table>
      <div className="mt-20 flex flex-wrap gap-x-20 gap-y-10 text-small text-text-muted" aria-hidden="true">
        {[3, 2, 1].map((n) => <span key={n} className="flex items-center gap-10"><Dots filled={n} />{WORDS[n]}</span>)}
      </div>
    </div>
  );
}

// Pick a column and it opens up, with what each of its scores means under the dots.
// Left alone, it moves across the four by itself.
export function CompetitiveGrid() {
  const [on, setOn] = useState(0);
  const [picked, setPicked] = useState(0);
  const [seen, setSeen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const since = Date.now() - picked;
    const timer = setTimeout(() => setOn((n) => (n + 1) % PLATFORMS.length), picked && since < AWAY ? AWAY - since : STEP);
    return () => clearTimeout(timer);
  }, [on, seen, picked]);

  const columns = `minmax(150px, 1.1fr) ${PLATFORMS.map((_, i) => (i === on ? "2.2fr" : "0.7fr")).join(" ")}`;
  const note = (r: (typeof ROWS)[number], i: number) => (i === 0 ? r.why : MEANS[r.name][r.dots[i]]);

  return (
    <div>
      <ScoresAtAGlance />
      <div ref={box} className="cutout hidden p-30 md:block">
        <div className="relative overflow-x-auto">
          <div role="table" aria-label="How Path to Pro compared with three competitors" className="min-w-[640px] text-left text-small text-text-primary">
            <div role="row" className="grid transition-[grid-template-columns] duration-500" style={{ gridTemplateColumns: columns }}>
              <span role="columnheader" className="pr-20 pb-10"><span className="sr-only">What we compared</span></span>
              {PLATFORMS.map((p, i) => (
                <span role="columnheader" key={p} className={clsx("px-10 pb-10 align-bottom transition-colors duration-500", i === on && "rounded-t-sm bg-bg-primary")}>
                  <button type="button" aria-pressed={i === on} onClick={() => { setOn(i); setPicked(Date.now()); }} className="cursor-pointer text-left font-bold">
                    {i === 0 ? p : <span className="inline-block select-none blur-[5px]">{p}</span>}
                  </button>
                </span>
              ))}
            </div>
            {ROWS.map((r, k) => (
              <div role="row" key={r.name} className="grid border-t border-text-primary/15 transition-[grid-template-columns] duration-500" style={{ gridTemplateColumns: columns }}>
                <span role="rowheader" className="py-10 pr-20 font-bold">{r.name}</span>
                {r.dots.map((d, i) => (
                  <span role="cell" key={i} className={clsx("min-w-0 px-10 py-10 transition-colors duration-500", i === on && "bg-bg-primary", i === on && k === ROWS.length - 1 && "rounded-b-sm")}>
                    <Dots filled={d} />
                    <span aria-hidden={i !== on} className={clsx("block overflow-hidden text-text-muted transition-[max-height,opacity] duration-500", i === on ? "mt-5 max-h-[60px] opacity-100" : "max-h-0 opacity-0")}>
                      {note(r, i)}
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-20 flex flex-wrap gap-x-20 gap-y-10 text-small text-text-muted" aria-hidden="true">
          {[3, 2, 1].map((n) => <span key={n} className="flex items-center gap-10"><Dots filled={n} />{WORDS[n]}</span>)}
        </div>
      </div>
      <Caption className="mt-20" label="Two gaps nobody filled.">
        AI help with profiles, and a way to check that a job is real.
      </Caption>
    </div>
  );
}
