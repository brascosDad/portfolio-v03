"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import type { Fix } from "@/lib/types";

const POINTS = 900;
const HEIGHT = 120;
const KNOB = 22;

function show(value: number, format: Fix["format"]): string {
  if (format === "clock") {
    const s = Math.round(value);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }
  if (format === "percent") return `${value >= 0.5 ? "+" : ""}${Math.round(value)}%`;
  const n = Math.round(value);
  return format === "steps" ? `${n} ${n === 1 ? "step" : "steps"}` : String(n);
}

// Each card gets its own tangle from the seed.
// One line: smooth to the left of the knob, tangled to the right of it.
function tangle(width: number, v: number, seed: number): string {
  const mid = HEIGHT / 2;
  const span = width - KNOB * 2;
  const loops = Math.max(5, Math.round(width / 75));
  const size = Math.min(46, width / 12);
  let d = "";
  for (let i = 0; i <= POINTS; i++) {
    const u = i / POINTS;
    const mess = Math.max(0, Math.min(1, (u - v) / 0.1)) * Math.min(1, (1 - u) / 0.04);
    const a = u * Math.PI * 2 * loops + seed;
    const x = KNOB + u * span + mess * size * (Math.sin(a) + 0.5 * Math.sin(a * 0.37 + 1));
    const y = mid + mess * size * (0.75 * Math.cos(a + Math.sin(a * 0.23)) + 0.32 * Math.sin(a * 0.61));
    d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

// Drag the knob to untangle the problem.
export function FixIt({ fix }: { fix: Fix }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(600);
  const [v, setV] = useState(0);
  const touched = useRef(false);
  const seen = useInView(box, { once: true, amount: 0.8 });
  const still = useReducedMotion();

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // A nudge the first time it's on screen, so people know it moves.
  useEffect(() => {
    if (!seen || still) return;
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = (now - start) / 1100;
      if (touched.current) return;
      setV(t < 1 ? 0.16 * Math.sin(Math.PI * t) : 0);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [seen, still]);

  const done = v > 0.97;
  const value = show(fix.before + (fix.after - fix.before) * v, fix.format);
  const message = done ? fix.result : fix.problem;

  return (
    <div className="cutout p-20 md:p-30">
      <div className="relative flex flex-col gap-10 md:flex-row md:items-start md:justify-between md:gap-40">
        <p className="min-h-[2.4em] max-w-[32em] text-h2 text-text-primary md:min-h-0" aria-live="polite">
          {message}
        </p>
        <p className="shrink-0 md:text-right">
          <span className="block text-h1 tabular-nums text-text-primary">{value}</span>
          <span className="block text-small text-text-muted">{fix.label}</span>
        </p>
      </div>

      <div ref={box} className="relative mt-10 h-[120px]">
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(v * 100)}
          aria-label={`Fix it: ${fix.label}`}
          aria-valuetext={`${value}. ${message}`}
          onPointerDown={() => (touched.current = true)}
          onChange={(e) => {
            touched.current = true;
            const next = Number(e.target.value) / 100;
            setV(next > 0.96 ? 1 : next);
          }}
          className="fix-it peer absolute inset-0 z-10 h-full w-full cursor-grab active:cursor-grabbing"
        />
        <svg aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible text-accent peer-focus-visible:[&_.ring]:opacity-100">
          <path d={tangle(width, v, fix.problem.length)} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <g transform={`translate(${KNOB + v * (width - KNOB * 2)} ${HEIGHT / 2})`}>
            <circle className="ring opacity-0" r={KNOB + 5} fill="none" stroke="var(--color-text-primary)" strokeWidth="2" />
            <circle r={KNOB} fill="currentColor" />
            <path
              d={done ? "M-8 0L-2 6L9 -6" : "M-5 -6L-11 0L-5 6M5 -6L11 0L5 6"}
              fill="none"
              stroke="var(--color-bg-primary)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      </div>
      {/* The result is always here, for anyone who doesn't drag. */}
      <div className="relative flex min-h-[3em] justify-between gap-20 text-small text-text-muted md:min-h-0">
        <p>{done ? fix.also : "Drag to fix it"}</p>
        {!done && <p className="font-bold text-text-primary">{show(fix.after, fix.format)}</p>}
      </div>
    </div>
  );
}
