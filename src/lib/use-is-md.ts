"use client";

import { useEffect, useState } from "react";

// Matches Tailwind's `md` breakpoint (768px). Returns `null` on the
// first render so callers can render an SSR-safe fallback until the
// real viewport width is known. Below it is a phone.
export function useIsMd(): boolean | null {
  const [isMd, setIsMd] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsMd(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isMd;
}
