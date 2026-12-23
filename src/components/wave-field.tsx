"use client";

import { useEffect, useRef } from "react";
import { readToken, TOKENS_CHANGED } from "@/lib/tokens";

interface WaveFieldProps {
  children: React.ReactNode;
  className?: string;
  // How far rings travel, as a multiple of the field's width.
  reach?: number;
}

const clamp = (x: number) => Math.max(0, Math.min(1, x));

// Positions every ring inside it. Rings start at the element marked
// data-wave-origin="x,y" (fractions of that element) and move only on scroll.
export function WaveField({ children, className, reach = 0.85 }: WaveFieldProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const field = ref.current;
    if (!field) return;
    const origin = field.querySelector<HTMLElement>("[data-wave-origin]");
    if (!origin) return;
    const [fx, fy] = (origin.dataset.waveOrigin ?? "0.5,0.5").split(",").map(Number);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const svgs = [...field.querySelectorAll<SVGSVGElement>("[data-waves]")].map((svg) => ({
      svg,
      source: svg.dataset.waves === "source",
      paths: [...svg.querySelectorAll("path")],
    }));

    const source = svgs.find((s) => s.source)?.svg;

    let t = { count: 0, strength: 0, fade: 0, speed: 0 };
    const read = () => {
      t = {
        count: Math.round(readToken("--wave-count")),
        strength: readToken("--wave-strength"),
        fade: readToken("--wave-fade"),
        speed: readToken("--wave-speed"),
      };
    };

    const draw = () => {
      const o = origin.getBoundingClientRect();
      const x = o.left + o.width * fx;
      const y = o.top + o.height * fy;
      const near = o.width * 0.2;
      let far = field.clientWidth * reach;
      // With a source window, rings stay solid inside it, reach its far
      // corners, and start fading at its nearest edge.
      let edge = 0;
      if (source) {
        const s = source.getBoundingClientRect();
        far = Math.max(far, Math.hypot(Math.max(x - s.left, s.right - x), Math.max(y - s.top, s.bottom - y)));
        edge = Math.max(0, Math.min(x - s.left, s.bottom - y));
      }
      const phase = still ? 0 : (scrollY / innerHeight) * 0.56 * t.speed;
      for (const { svg, paths, source: solid } of svgs) {
        const r = svg.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200) continue;
        paths.forEach((path, k) => {
          if (k >= t.count) {
            path.style.opacity = "0";
            return;
          }
          const u = (k / t.count + phase) % 1;
          const radius = near + u * far;
          path.setAttribute("transform", `translate(${x - r.left} ${y - r.top}) scale(${radius})`);
          const left = source ? clamp((near + far - radius) / Math.max(1, near + far - edge)) : 1 - u;
          path.style.opacity = String(clamp(u / 0.1) * (solid ? 1 : Math.pow(left, t.fade)) * t.strength);
        });
      }
    };

    // Keep drawing briefly after the last scroll so eased layouts can settle.
    let until = 0;
    let frame = 0;
    const loop = () => {
      draw();
      frame = performance.now() < until ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => {
      until = performance.now() + 900;
      if (!frame) frame = requestAnimationFrame(loop);
    };
    const reread = () => {
      read();
      wake();
    };

    read();
    until = performance.now() + 1800;
    frame = requestAnimationFrame(loop);
    const ro = new ResizeObserver(wake);
    ro.observe(field);
    addEventListener("scroll", wake, { passive: true });
    addEventListener(TOKENS_CHANGED, reread);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      removeEventListener("scroll", wake);
      removeEventListener(TOKENS_CHANGED, reread);
    };
  }, [reach]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
