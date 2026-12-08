"use client";

import { useImperativeHandle, useRef } from "react";
import { clamp, ease, mix, wobble, type Scrubbed } from "@/lib/motion";
import { readToken } from "@/lib/tokens";

const GUITAR = { src: "/hero/ernest-guitar.webp", w: 951, h: 1960, x: 0.62, y: 0.41 }; // x, y: middle of the guitar
const BOAT = { src: "/hero/ernest-boat.webp", w: 1100, h: 704, waist: 0.6 };
const LINES = 40;
const ARRIVE = 0.92; // the boat is in place
const STROKES = 3; // pulls on the oars

// One set of rings, all the way through. They spread from the guitar, then their
// shared center sinks far below the box, which flattens them into water. They
// always share that center, so spacing never changes and lines never cross.
//   0–40%   Ernest moves up; rings spread out of the guitar
//   38–64%  he slides off to the right; the rings flatten
//   50–92%  the water drops and he rows in from the left
export function GuitarToBoat({ ref }: { ref: React.Ref<Scrubbed> }) {
  const box = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    draw(p) {
      const el = box.current;
      if (!el) return;
      const guitar = el.querySelector("img")!;
      const boat = el.querySelector("image")!;
      const above = el.querySelector("clipPath path")!;
      const lines = el.querySelectorAll<SVGPathElement>(".jam-line");
      const W = el.clientWidth;
      const H = el.clientHeight;
      if (!W || !H) return;

      // Guitar
      const gw = Math.min(W * 0.46, Math.max(H, 200) * 0.75) * readToken("--jam-guitar");
      const gh = (gw * GUITAR.h) / GUITAR.w;
      const gx = W - gw - Math.min(W * 0.06, 60);
      const gy = mix(16, H * 0.52 - gh * GUITAR.y, clamp(p / 0.4));
      const out = ease((p - 0.38) / 0.26);
      guitar.style.width = `${gw}px`;
      guitar.style.transform = `translate(${gx + out * (W - gx + 20)}px, ${gy - out * H * 0.25}px) scaleX(-1)`;

      // Rings
      const sx = gx + gw * GUITAR.x;
      const sy = gy + gh * GUITAR.y;
      const gap = Math.max(12, readToken("--wave-gap"));
      const calm = ease((p - 0.36) / 0.34);
      const surface = H * readToken("--jam-water");
      const widest = clamp((p - 0.04) / 0.36) * W * 1.05;
      const sunk = calm ** 3 * W * 60;
      const top = mix(sy - widest, surface, ease((p - 0.36) / 0.42));
      const center = top + widest + sunk;
      const beat = p * Math.PI * 6;
      const trace = (k: number) => {
        const ring = widest - k * gap;
        const radius = ring + sunk;
        const sweep = Math.min(Math.PI, (W * 1.25) / radius);
        const closed = sweep === Math.PI;
        const steps = Math.max(120, Math.round(W / 3.6));
        let d = "";
        for (let j = 0; j <= steps; j++) {
          const q = mix(-sweep, sweep, j / steps);
          const ripple = 5 * Math.sin((q * radius * Math.PI * 2) / 92 + beat + k * 0.9);
          const r = radius + mix(ring * (wobble(q) - 1), ripple, calm);
          d += `${j ? "L" : "M"}${(sx + Math.sin(q) * r).toFixed(1)} ${(center - Math.cos(q) * r).toFixed(1)}`;
        }
        return closed ? `${d}Z` : d;
      };
      lines.forEach((line, k) => {
        const on = widest - k * gap > 4 && top + k * gap < H + gap;
        line.setAttribute("d", on ? trace(k) : "");
      });

      // Boat: only what's above the waterline shows
      const row = clamp((p - 0.44) / (ARRIVE - 0.44));
      const pull = row - (Math.sin(row * Math.PI * 2 * STROKES) / (Math.PI * 2 * STROKES)) * 0.8;
      const bh = Math.min((W * 0.92 * BOAT.h) / BOAT.w, (surface - 12) / BOAT.waist);
      const bw = (bh * BOAT.w) / BOAT.h;
      const bx = mix(-bw - 10, (W - bw) / 2, pull);
      const by = surface - bh * BOAT.waist;
      const rock = Math.sin(row * Math.PI * 2 * STROKES) * 3;
      boat.setAttribute("width", String(bw));
      boat.setAttribute("height", String(bh));
      boat.setAttribute("transform", `translate(${bx} ${by}) rotate(${rock} ${bw / 2} ${bh * BOAT.waist})`);
      above.setAttribute("d", row > 0 ? `${trace(0)}L${W * 3} -60L${-W * 3} -60Z` : "");
    },
  }));

  return (
    <div ref={box} className="absolute inset-0">
      <svg aria-hidden="true" className="waves">
        <clipPath id="above-water">
          <path style={{ opacity: 1 }} />
        </clipPath>
        <g clipPath="url(#above-water)">
          <image href={BOAT.src} />
        </g>
        {Array.from({ length: LINES }, (_, k) => (
          <path key={k} className="jam-line" />
        ))}
      </svg>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={GUITAR.src} alt="Ernest singing and playing guitar, then rowing a boat" width={GUITAR.w} height={GUITAR.h} className="jam-guitar" />
    </div>
  );
}
