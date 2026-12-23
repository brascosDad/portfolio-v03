"use client";

import { useEffect, useState } from "react";

// Whether the Yonas booking tool can be used at this size:
//   "live"   big enough to click around in. A mouse manages smaller buttons than a finger,
//            so a window with one goes down to 860px and a touch screen stops at 1024px
//   "widen"  there's a mouse, but the window is too narrow
//   "still"  a phone or tablet: show the picture
// `null` until the real screen is known.
export type CanPlay = "live" | "widen" | "still" | null;

export function useCanPlay(): CanPlay {
  const [can, setCan] = useState<CanPlay>(null);

  useEffect(() => {
    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)");
    const roomy = window.matchMedia("(min-width: 860px)");
    const wide = window.matchMedia("(min-width: 1024px)");
    const all = [mouse, roomy, wide];
    const update = () => setCan(wide.matches || (mouse.matches && roomy.matches) ? "live" : mouse.matches ? "widen" : "still");
    update();
    all.forEach((q) => q.addEventListener("change", update));
    return () => all.forEach((q) => q.removeEventListener("change", update));
  }, []);

  return can;
}
