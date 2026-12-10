"use client";

import { useEffect, useRef, useState } from "react";

// Seconds into a loop of `length` seconds, ticking every frame while it's on screen.
// Anyone who asked for less motion gets the moment at `rest`, standing still.
export function useClock(length: number, rest: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(rest);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let start = 0;
    let seen = false;
    const watch = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen && !frame) {
        start = performance.now() - 0;
        frame = requestAnimationFrame(tick);
      }
    });
    const tick = (now: number) => {
      if (!seen) {
        frame = 0;
        return;
      }
      // A frame can be stamped a hair before the start; never hand out a negative time
      setT(Math.max(0, (now - start) / 1000) % length);
      frame = requestAnimationFrame(tick);
    };
    if (ref.current) watch.observe(ref.current);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [length]);

  return [ref, t] as const;
}

// 0 before `from`, 1 after `to`, eased in between.
export function span(t: number, from: number, to: number) {
  const u = Math.min(1, Math.max(0, (t - from) / (to - from)));
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}
