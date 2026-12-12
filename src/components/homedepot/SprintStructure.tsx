"use client";

import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";
import { useChoice } from "@/lib/use-choice";

const COLUMNS = [
  {
    title: "What we knew",
    items: [
      { title: "Our own site", body: "Every step a candidate takes, and where it hurts." },
      { title: "Competitors", body: "How others help people find work." },
      { title: "Past research", body: "Feedback and drop-off data we already had." },
    ],
  },
  {
    title: "What we did",
    items: [
      { title: "Mapped the gaps", body: "Where we fell furthest short." },
      { title: "Scored the field", body: "Every platform, on nine measures." },
      { title: "Ranked what was left", body: "The areas where all the evidence agreed." },
    ],
  },
];

const AREAS = ["Onboarding", "Profile building", "Job application"];

// How the sprint got from what we knew to three things worth testing: the board
// (default) or the three boxes, chosen in Tweak.
export function SprintStructure() {
  return useChoice("--sprint", "board") === "boxes" ? <SprintBoxes /> : <SprintBoard />;
}

const TILT = [-1.6, 1.2, -0.6, 1.8, -1.2, 0.8];

function Sticky({ title, body, color, delay, tilt }: { title: string; body?: string; color: string; delay: number; tilt: number }) {
  return (
    <div className={clsx("sticky rounded-sm p-15", color)} style={{ transitionDelay: `${delay}s`, rotate: `${tilt}deg` }}>
      <p className="text-body font-bold text-text-primary">{title}</p>
      {body && <p className="mt-5 text-small text-text-primary">{body}</p>}
    </div>
  );
}

// The sprint as its board: notes go up column by column as it comes into view,
// then an arrow, then the three areas worth testing
function SprintBoard() {
  const board = useRef<HTMLDivElement>(null);
  const [played, setPlayed] = useState(false);
  useEffect(() => {
    const el = board.current;
    if (!el) return;
    const watch = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setPlayed(true);
      watch.disconnect();
    }, { threshold: 0.35 });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return (
    <div ref={board} data-played={played || undefined} className="cutout sprint-board p-20 md:p-30">
      <div className="relative flex flex-wrap items-center justify-between gap-10">
        <p className="text-body font-bold text-text-primary">Path to Pro design sprint</p>
        <span className="raised flex items-center gap-10 rounded-full px-15 py-5 text-small text-text-primary">
          <span aria-hidden="true" className="grid h-[24px] w-[24px] place-items-center rounded-full bg-text-primary text-small font-bold text-bg-primary">E</span>
          Facilitated by Ernest
        </span>
      </div>
      <div className="relative mt-30 grid gap-30 lg:grid-cols-[1fr_1fr_auto_1fr] lg:gap-20">
        {COLUMNS.map((column, c) => (
          <div key={column.title}>
            <h4 className="text-eyebrow uppercase text-text-secondary">{column.title}</h4>
            <div className="mt-15 grid gap-15">
              {column.items.map((item, i) => (
                <Sticky key={item.title} title={item.title} body={item.body} color={c ? "bg-sticky-blue" : "bg-sticky-yellow"} delay={0.15 + c * 0.9 + i * 0.18} tilt={TILT[c * 3 + i]} />
              ))}
            </div>
          </div>
        ))}
        <svg className="sprint-arrow hidden self-center text-accent lg:block" width="56" height="60" viewBox="0 0 56 60" fill="none" aria-hidden="true">
          <path d="M4 34c12-14 26-16 42-8m-9-9 10 9-12 5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transitionDelay: "2s" }} />
        </svg>
        <div>
          <h4 className="text-eyebrow uppercase text-text-secondary">Where to start</h4>
          <p className="sticky sticky-plain mt-10 text-h1 text-accent" style={{ transitionDelay: "2.5s" }}>3 areas</p>
          <div className="mt-10 grid gap-15">
            {AREAS.map((area, i) => (
              <Sticky key={area} title={area} color="bg-sticky-orange" delay={2.7 + i * 0.22} tilt={TILT[5 - i]} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SprintBoxes() {
  return (
    <div className="grid gap-20 lg:grid-cols-3">
      {COLUMNS.map((column) => (
        <div key={column.title} className="cutout p-20 md:p-30">
          <h4 className="text-eyebrow uppercase text-text-secondary">{column.title}</h4>
          {column.items.map((item) => (
            <div key={item.title} className="mt-20">
              <p className="text-body font-bold text-text-primary">{item.title}</p>
              <p className="text-small text-text-muted">{item.body}</p>
            </div>
          ))}
        </div>
      ))}
      <div className="raised p-20 md:p-30">
        <h4 className="text-eyebrow uppercase text-text-secondary">Where to start</h4>
        <p className="mt-20 text-h1 text-accent">3 areas</p>
        <ul className="mt-10 list-disc pl-20 text-body text-text-primary">
          {AREAS.map((area) => <li key={area}>{area}</li>)}
        </ul>
      </div>
    </div>
  );
}
