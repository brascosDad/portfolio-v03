"use client";

import { useImperativeHandle, useRef } from "react";
import { clamp, wobble, type Scrubbed } from "@/lib/motion";
import { readToken } from "@/lib/tokens";

interface NotebookRingsProps {
  ref: React.Ref<Scrubbed>;
  // The photo the rings come out of, and where on it (fractions).
  from: React.RefObject<HTMLImageElement | null>;
  at: [number, number];
}

const MAX = 32;
const STEPS = 140;

const RING = Array.from({ length: STEPS }, (_, j) => {
  const q = (j / STEPS) * Math.PI * 2;
  return [Math.cos(q) * wobble(q), Math.sin(q) * wobble(q)];
});

// Rings that spread out of the notebook and fade before the text. Spacing and
// thickness are the same tokens the guitar and the water use.
export function NotebookRings({ ref, from, at: [ax, ay] }: NotebookRingsProps) {
  const svg = useRef<SVGSVGElement>(null);

  useImperativeHandle(ref, () => ({
    draw(p) {
      const img = from.current;
      if (!svg.current || !img) return;
      const cx = img.offsetLeft + img.offsetWidth * ax;
      const cy = img.offsetTop + img.offsetHeight * ay;
      const far = svg.current.clientWidth * 0.62;
      const gap = Math.max(12, readToken("--wave-gap"));
      const strength = readToken("--wave-strength");
      const fade = readToken("--wave-fade");
      const moved = (p * 2.4 * readToken("--wave-speed")) % 1;
      svg.current.querySelectorAll("path").forEach((path, k) => {
        const r = (k + moved) * gap;
        const u = r / far;
        if (u >= 1) {
          path.style.opacity = "0";
          return;
        }
        path.setAttribute("d", `M${RING.map(([x, y]) => `${(cx + x * r).toFixed(1)} ${(cy + y * r).toFixed(1)}`).join("L")}Z`);
        path.style.opacity = String(clamp(r / gap) * (1 - u) ** fade * strength);
      });
    },
  }));

  return (
    <svg ref={svg} aria-hidden="true" className="waves">
      {Array.from({ length: MAX }, (_, k) => (
        <path key={k} />
      ))}
    </svg>
  );
}
