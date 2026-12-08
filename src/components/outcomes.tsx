"use client";

import { useEffect, useRef } from "react";
import { clamp, mix } from "@/lib/motion";
import type { Outcome } from "@/lib/types";

const COUNT = 1800;
const STAGGER = 250;
const LOOP = 2200; // the symbols repeat this often

function show(n: number, unit: Outcome["unit"]): string {
  const v = Math.round(n);
  if (unit === "clock") return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}`;
  return unit === "percent" ? `${v}%` : String(v);
}

// Up: the slope tilts from flat to 45 degrees. Down: it tips the other way.
const slope = (trend: Outcome["trend"], k: number) =>
  trend === "up" ? `4,44 44,44 44,${mix(43, 4, k)}` : `4,4 44,${mix(4, 43, k)} 44,44 4,44`;

// The five on a die. All but the middle one go poof.
const DOTS = [[8, 8], [40, 8], [8, 40], [40, 40], [24, 24]];

function Symbol({ trend }: { trend: Outcome["trend"] }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="h-[36px] w-[36px] shrink-0 overflow-visible md:h-[44px] md:w-[44px]">
      {trend === "fewer" ? (
        DOTS.map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={7} fill="currentColor" opacity={i < 4 ? 0.15 : 1} />)
      ) : (
        <polygon points={slope(trend, 1)} fill="currentColor" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
      )}
    </svg>
  );
}

// Each case study's results. Numbers count once, the first time they're on screen.
// The symbols keep going while they're visible. The finished state is what's in the HTML, so nothing depends on the motion.
export function Outcomes({ items }: { items: Outcome[] }) {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = list.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rows = [...el.children].map((li, i) => ({
      item: items[i],
      number: li.querySelector<HTMLElement>("[data-number]")!,
      polygon: li.querySelector("polygon"),
      dots: [...li.querySelectorAll("circle")].slice(0, 4),
    }));

    // Lean back, then spring past the mark and settle.
    const spring = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
    const slopeAt = (ms: number) => {
      if (ms < COUNT) return spring(clamp(ms / COUNT));
      const t = (ms - COUNT) % LOOP;
      if (t < LOOP - 1200) return 1;
      const lean = clamp((t - (LOOP - 1200)) / 450);
      return lean < 1 ? 1 - 0.95 * lean * lean : mix(0.05, 1, spring(clamp((t - (LOOP - 750)) / 750)));
    };

    const draw = (ms: number) => {
      rows.forEach(({ item, number, polygon, dots }, i) => {
        const mine = Math.max(0, ms - i * STAGGER);
        const count = 1 - (1 - clamp(mine / COUNT)) ** 3;
        const text = show(mix(item.from, item.to, count), item.unit);
        if (number.textContent !== text) number.textContent = text;
        polygon?.setAttribute("points", slope(item.trend, slopeAt(mine)));
        dots.forEach((dot, d) => {
          const t = mine % LOOP;
          const gone = clamp((t - 250 - d * 230) / 260);
          const back = clamp((t - (LOOP - 500) - d * 60) / 220);
          dot.setAttribute("r", String(7 + 6 * Math.sin(gone * Math.PI) + 2 * Math.sin(back * Math.PI)));
          dot.setAttribute("opacity", String(1 - 0.85 * gone * (1 - back)));
        });
      });
    };

    draw(0);
    let frame = 0;
    let played = 0;
    let then = 0;
    const step = (now: number) => {
      played += Math.min(50, now - then);
      then = now;
      draw(played);
      frame = requestAnimationFrame(step);
    };
    const seen = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(frame);
        // Starts once they're well up the screen, where people are looking, then
        // keeps going until they're gone.
        if (!entry.isIntersecting || (!played && entry.intersectionRatio < 1)) return;
        then = performance.now();
        frame = requestAnimationFrame(step);
      },
      { threshold: [0, 1], rootMargin: "0px 0px -18% 0px" },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [items]);

  return (
    <ul ref={list} className="outcomes">
      {items.map((item) => (
        <li key={item.label} className="flex items-start gap-20">
          <span className="text-accent">
            <Symbol trend={item.trend} />
          </span>
          <p>
            <span data-number aria-hidden="true" className="block text-h1 tabular-nums text-text-primary">
              {show(item.to, item.unit)}
            </span>
            <span className="sr-only">{show(item.to, item.unit)} </span>
            <span className="block text-body text-text-primary">{item.label}</span>
            {item.note && <span className="block text-small text-text-muted">{item.note}</span>}
          </p>
        </li>
      ))}
    </ul>
  );
}
