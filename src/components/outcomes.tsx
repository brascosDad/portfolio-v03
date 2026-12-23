"use client";

import { useEffect, useRef } from "react";
import { clsx } from "clsx";
import { clamp, ease, mix } from "@/lib/motion";
import type { Outcome } from "@/lib/types";

const COUNT = 1800;
const STAGGER = 250;
const LOOP = 2200; // the symbols repeat this often

function show(n: number, unit: Outcome["unit"]): string {
  const v = Math.round(n);
  if (unit === "clock") return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}`;
  return unit === "percent" ? `${v}%` : String(v);
}

// The five on a die. All but the middle one go poof.
const DOTS = [[8, 8], [40, 8], [8, 40], [40, 40], [24, 24]];

function Symbol({ trend }: { trend: Outcome["trend"] }) {
  const size = "block h-[40px] w-[40px] shrink-0 md:h-[48px] md:w-[48px]";
  if (trend === "fewer") {
    return (
      <svg viewBox="0 0 48 48" aria-hidden="true" className={clsx(size, "overflow-visible text-accent")}>
        {DOTS.map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r={7} fill="currentColor" opacity={i < 4 ? 0.15 : 1} />
        ))}
      </svg>
    );
  }
  return (
    <span aria-hidden="true" className={clsx(size, "overflow-hidden rounded-full bg-accent text-bg-primary")}>
      <svg viewBox="0 0 48 48" className="h-full w-full">
        <g data-arrow>
          <path
            d={trend === "up" ? "M24 35V14M14 23L24 13L34 23" : "M24 13V34M14 25L24 35L34 25"}
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </span>
  );
}

// Each case study's results. Numbers count once, the first time they're on screen.
// The symbols keep going while they're visible. The finished state is
// what's in the HTML, so nothing depends on the motion.
export function Outcomes({ items }: { items: Outcome[] }) {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = list.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rows = [...el.children].map((li, i) => ({
      item: items[i],
      number: li.querySelector<HTMLElement>("[data-number]")!,
      arrow: li.querySelector("[data-arrow]"),
      dots: [...li.querySelectorAll("circle")].slice(0, 4),
    }));

    // How far an arrow has gone the way it points, in 48ths of its circle: out one
    // side, in from the other, a little past the middle, and settle.
    const flight = (ms: number) => {
      const t = ms % LOOP;
      if (t < 420) return 50 * ease(t / 420) ** 2;
      const back = clamp((t - 420) / 620) - 1;
      return -50 * (1 - (1 + 2.2 * back ** 3 + 1.2 * back ** 2));
    };

    const draw = (ms: number) => {
      rows.forEach(({ item, number, arrow, dots }, i) => {
        const mine = Math.max(0, ms - i * STAGGER);
        const count = 1 - (1 - clamp(mine / COUNT)) ** 3;
        const text = show(mix(item.from, item.to, count), item.unit);
        if (number.textContent !== text) number.textContent = text;
        arrow?.setAttribute("transform", `translate(0 ${flight(mine) * (item.trend === "up" ? -1 : 1)})`);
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
    // Starts once the top row is well up the screen, where people are looking, then
    // keeps going until they're gone. (It used to wait for the whole list to fit on
    // screen at once, which never happens on shorter screens, so it sat on "before".)
    const go = () => {
      cancelAnimationFrame(frame);
      then = performance.now();
      frame = requestAnimationFrame(step);
    };
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return cancelAnimationFrame(frame);
        const top = entry.boundingClientRect.top;
        if (played || top < innerHeight * 0.7) go();
        // Scrolled in from below the threshold: wait for the next crossing
      },
      { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] },
    );
    // A list that arrives already past the trigger point (jumped to, or the page
    // restored its scroll) still counts.
    const check = () => {
      if (played) return removeEventListener("scroll", check);
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * 0.7 && r.bottom > 0) go();
    };
    addEventListener("scroll", check, { passive: true });
    seen.observe(el);
    return () => {
      seen.disconnect();
      removeEventListener("scroll", check);
      cancelAnimationFrame(frame);
    };
  }, [items]);

  return (
    <ul ref={list} className="outcomes">
      {items.map((item) => (
        <li key={item.label} className="raised flex items-start gap-20 p-20">
          <Symbol trend={item.trend} />
          <p>
            <span aria-hidden="true" className="block text-h1 tabular-nums text-text-primary">
              <span data-number>{show(item.to, item.unit)}</span>
              {item.outOf && <span className="text-h2 font-normal text-text-muted">/{item.outOf}</span>}
            </span>
            <span className="sr-only">{show(item.to, item.unit)}{item.outOf && ` out of ${item.outOf}`} </span>
            <span className="block text-body text-text-primary">{item.label}</span>
            {item.note && <span className="block text-small text-text-muted">{item.note}</span>}
          </p>
        </li>
      ))}
    </ul>
  );
}
