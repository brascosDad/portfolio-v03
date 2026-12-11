"use client";

import { useEffect, useImperativeHandle, useRef } from "react";
import { clamp, wobble } from "@/lib/motion";
import { readToken } from "@/lib/tokens";
import { useChoice } from "@/lib/use-choice";

export interface RingsHandle {
  // Re-read tokens and the photo's position.
  measure: () => void;
  // How far, in pixels, the rings have traveled.
  draw: (traveled: number) => void;
}

interface RingsProps {
  ref: React.Ref<RingsHandle>;
  // The photo the rings come out of, and where on it (fractions).
  from: React.RefObject<HTMLElement | null>;
  at: [number, number];
}

const MAX = 40;
const STEPS = 160;

const RING = `M${Array.from({ length: STEPS }, (_, j) => {
  const q = (j / STEPS) * Math.PI * 2;
  return `${(Math.cos(q) * wobble(q)).toFixed(4)} ${(Math.sin(q) * wobble(q)).toFixed(4)}`;
}).join("L")}Z`;

// Orange rings spreading out of a photo and fading with distance. They share a
// center and a shape, so they never cross.
export function Rings({ ref, from, at: [ax, ay] }: RingsProps) {
  const svg = useRef<SVGSVGElement>(null);
  const shown = useChoice("--hero-bg", "none") === "rings";
  const g = useRef({ cx: 0, cy: 0, far: 1, gap: 38, strength: 1, fade: 2 });

  const measure = () => {
    const img = from.current;
    if (!svg.current || !img) return;
    // offsetLeft ignores the translate that puts the photo on its third.
    const [tx = 0, ty = 0] = getComputedStyle(img).translate.split(" ").map((t) => (parseFloat(t) || 0) / 100);
    // The rings always cover the same ground; --wave-count says how many share it.
    const far = Math.max(260, svg.current.clientWidth * 0.62);
    const gap = far / Math.max(1, Math.round(readToken("--wave-count")));
    g.current = {
      cx: img.offsetLeft + img.offsetWidth * (ax + tx),
      cy: img.offsetTop + img.offsetHeight * (ay + ty),
      far: readToken("--wave-count") < 1 ? 0 : far,
      gap,
      strength: readToken("--wave-strength"),
      fade: readToken("--wave-fade"),
    };
  };
  // Switched on from the Tweak panel after the hero measured: measure now
  useEffect(() => { if (shown) measure(); });

  useImperativeHandle(ref, () => ({
    measure,
    draw(traveled) {
      const { cx, cy, far, gap, strength, fade } = g.current;
      const first = ((traveled % gap) + gap) % gap;
      svg.current?.querySelectorAll("path").forEach((path, k) => {
        const r = first + k * gap;
        if (r >= far) {
          path.style.opacity = "0";
          return;
        }
        path.setAttribute("transform", `translate(${cx} ${cy}) scale(${r})`);
        path.style.opacity = String(clamp(r / gap) * (1 - r / far) ** fade * strength);
      });
    },
  }));

  // The hero's background is a choice (--hero-bg); the rings are one of them
  if (!shown) return null;
  return (
    <svg ref={svg} aria-hidden="true" className="waves">
      {Array.from({ length: MAX }, (_, k) => (
        <path key={k} d={RING} />
      ))}
    </svg>
  );
}
