"use client";

import { useImperativeHandle, useRef } from "react";
import { clamp, ease, mix, type Scrubbed } from "@/lib/motion";
import { readToken } from "@/lib/tokens";

interface SketchShapesProps {
  ref: React.Ref<Scrubbed>;
  // The photo the shapes come out of, and where on it (fractions).
  from: React.RefObject<HTMLImageElement | null>;
  at: [number, number];
}

const MAX = 16;
const STEPS = 96;

// What comes out of the notebook: loose scribbles that tidy themselves into
// clean screens as they travel. Same orange line as the sound waves.
export function SketchShapes({ ref, from, at: [ax, ay] }: SketchShapesProps) {
  const svg = useRef<SVGSVGElement>(null);

  useImperativeHandle(ref, () => ({
    draw(p) {
      const img = from.current;
      if (!svg.current || !img) return;
      const cx = img.offsetLeft + img.offsetWidth * ax;
      const cy = img.offsetTop + img.offsetHeight * ay;
      const near = img.offsetWidth * 0.1;
      const far = svg.current.clientWidth * 0.5;
      const count = Math.round(readToken("--wave-count"));
      const strength = readToken("--wave-strength");
      const fade = readToken("--wave-fade");
      const phase = p * 0.3 * readToken("--wave-speed");
      svg.current.querySelectorAll("path").forEach((path, k) => {
        if (k >= count) {
          path.style.opacity = "0";
          return;
        }
        const u = (k / count + phase) % 1;
        const tidy = ease(u * 1.7);
        const power = 2 / mix(2, 6, tidy);
        const tilt = (1 - tidy) * Math.sin(k * 2.3) * 0.7;
        let d = "";
        for (let j = 0; j < STEPS; j++) {
          const q = (j / STEPS) * Math.PI * 2;
          const loose = 1 + (1 - tidy) * (0.16 * Math.sin(q * 3 + k * 2.1) + 0.08 * Math.sin(q * 5 + k * 3.3));
          const r = (near + u * far) * loose;
          const c = Math.cos(q);
          const s = Math.sin(q);
          const x = Math.sign(c) * Math.abs(c) ** power * r;
          const y = Math.sign(s) * Math.abs(s) ** power * r * 0.8;
          const px = cx + x * Math.cos(tilt) - y * Math.sin(tilt);
          const py = cy + x * Math.sin(tilt) + y * Math.cos(tilt);
          d += `${j ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`;
        }
        path.setAttribute("d", `${d}Z`);
        path.style.opacity = String(clamp(u / 0.08) * (1 - u) ** fade * strength);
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
