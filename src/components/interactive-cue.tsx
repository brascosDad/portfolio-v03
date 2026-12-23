"use client";

import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";
import { useChoice } from "@/lib/use-choice";

interface InteractiveCueProps {
  className?: string;
}

// Says "you can play with this" on anything on the site that you can click or tap.
// Sits in the corner of its cutout and steps aside the first time someone touches the
// piece, since by then they know. Replaces the pulsing ring, which never said what it
// meant and never stopped. Its style is the --interactive-cue token.
export function InteractiveCue({ className }: InteractiveCueProps) {
  const style = useChoice("--interactive-cue", "pill");
  const me = useRef<HTMLSpanElement>(null);
  const [used, setUsed] = useState(false);
  const [tapped, setTapped] = useState(false);

  useEffect(() => {
    // The cutout it sits in is the piece
    const piece = me.current?.closest<HTMLElement>(".cutout") ?? me.current?.parentElement;
    if (!piece) return;
    const done = () => setUsed(true);
    piece.addEventListener("pointerdown", done, { once: true });
    // The first time it's well on screen, the finger turns and taps the pill, once
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setTapped(true);
      seen.disconnect();
    }, { rootMargin: "0px 0px -25% 0px" });
    if (me.current) seen.observe(me.current);
    return () => {
      piece.removeEventListener("pointerdown", done);
      seen.disconnect();
    };
  }, []);

  if (style === "none" || style === "pulse") return null;

  return (
    <span
      ref={me}
      aria-hidden="true"
      className={clsx("interactive-cue text-small", tapped && "interactive-cue-tap", used && "interactive-cue-used", className)}
      data-style={style}
    >
      <svg className="interactive-cue-hand" width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M6 8.5V3a1.25 1.25 0 0 1 2.5 0v4.5m0-1a1.25 1.25 0 0 1 2.5 0v1.5m0-.5a1.25 1.25 0 0 1 2.5 0V10a4.5 4.5 0 0 1-4.5 4.5h-.6a4.5 4.5 0 0 1-3.6-1.8L2.6 10.4a1.25 1.25 0 0 1 2-1.5L6 10.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="interactive-cue-word font-bold">Interactive</span>
    </span>
  );
}
