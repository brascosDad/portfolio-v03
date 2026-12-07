"use client";

import { useEffect, useRef } from "react";
import { clsx } from "clsx";
import { clamp, mix } from "@/lib/motion";
import type { Outcome } from "@/lib/types";

const COUNT = 1300;
const STAGGER = 180;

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

// Each case study's results. They play once, the first time they're on screen.
// The finished state is what's in the HTML, so nothing depends on the motion.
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

    const draw = (ms: number) => {
      rows.forEach(({ item, number, polygon, dots }, i) => {
        const t = clamp((ms - i * STAGGER) / COUNT);
        const out = 1 - (1 - t) ** 3;
        number.textContent = show(mix(item.from, item.to, out), item.unit);
        // A little past the mark, then back
        const spring = 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
        polygon?.setAttribute("points", slope(item.trend, spring));
        dots.forEach((dot, d) => {
          const gone = clamp((ms - i * STAGGER - 250 - d * 230) / 260);
          dot.setAttribute("r", String(7 + 6 * Math.sin(gone * Math.PI)));
          dot.setAttribute("opacity", String(1 - gone * 0.85));
        });
      });
    };

    draw(0);
    let frame = 0;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        const start = performance.now();
        const end = COUNT + STAGGER * rows.length;
        const step = (now: number) => {
          draw(Math.max(0, now - start));
          if (now - start < end) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [items]);

  return (
    <ul ref={list} className={clsx("grid gap-20 md:gap-30", items.length === 2 && "md:grid-cols-2", items.length > 2 && "md:grid-cols-3")}>
      {items.map((item) => (
        <li key={item.label} className="flex items-start gap-20">
          <span className="text-good">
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
