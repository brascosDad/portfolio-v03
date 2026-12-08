"use client";

import { useImperativeHandle, useRef } from "react";
import { clamp, mix } from "@/lib/motion";

export interface NotebookWorkHandle {
  draw: (traveled: number) => void;
}

interface NotebookWorkProps {
  ref: React.Ref<NotebookWorkHandle>;
  // The photo the work comes out of, and where on it (fractions).
  from: React.RefObject<HTMLImageElement | null>;
  at: [number, number];
}

// w: width when it leaves, as a share of the window's height.
const WORK = [
  { src: "sketch-calendar", w: 0.22 },
  { src: "autotrader", w: 0.4 },
  { src: "akqa", w: 0.17, bare: true },
  { src: "sketch-venue", w: 0.22 },
  { src: "cardlytics", w: 0.4 },
];
const LAP = 1100; // ring pixels it takes a piece to get from the notebook to the edge

// Real sketches and screens that float up out of the notebook, past my face,
// and off the top. Decoration: the work itself is right below.
export function NotebookWork({ ref, from, at: [ax, ay] }: NotebookWorkProps) {
  const box = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    draw(traveled) {
      const el = box.current;
      const img = from.current;
      if (!el || !img || !el.offsetParent) return;
      const W = el.clientWidth;
      const H = el.clientHeight;
      const [tx = 0, ty = 0] = getComputedStyle(img).translate.split(" ").map((t) => (parseFloat(t) || 0) / 100);
      const x0 = img.offsetLeft + img.offsetWidth * (ax + tx);
      const y0 = img.offsetTop + img.offsetHeight * (ay + ty);
      [...el.children].forEach((child, i) => {
        const piece = child as HTMLElement;
        const u = (i / WORK.length + traveled / LAP) % 1;
        const q = 1 - u;
        // Up out of the page, then away over the words.
        const x = q * q * x0 + 2 * q * u * (x0 - W * 0.01) + u * u * (W * 0.92);
        const y = q * q * y0 + 2 * q * u * (H * 0.08) + u * u * (H * -0.12);
        const size = WORK[i].w * H * mix(0.14, 1, clamp(u * 1.25));
        const turn = mix(-18, 10, u) + Math.sin(i * 2.4) * 5;
        piece.style.width = `${size}px`;
        piece.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${turn}deg)`;
        piece.style.opacity = String(clamp(u / 0.06));
      });
    },
  }));

  return (
    <div ref={box} aria-hidden="true" className="hero-work">
      {WORK.map((piece) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={piece.src} src={`/hero/work/${piece.src}.webp`} alt="" loading="lazy" className={piece.bare ? "bare" : "sheet"} />
      ))}
    </div>
  );
}
