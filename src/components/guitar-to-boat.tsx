"use client";

import { useImperativeHandle, useRef } from "react";
import { clamp, ease, mix, type Scrubbed } from "@/lib/motion";
import { readToken } from "@/lib/tokens";

const GUITAR = { src: "/hero/ernest-guitar.webp", w: 951, h: 1960, x: 0.62, y: 0.41 }; // x, y: middle of the guitar
const BOAT = { src: "/hero/ernest-boat.webp", w: 1100, h: 704, waist: 0.6 };
const LINES = 4;
const STROKES = 3; // pulls on the oars

// The sound of the guitar turns into the water under the boat:
//   0–45%   Ernest moves up; sound spreads out of the guitar
//   42–70%  he slides off to the right; the sound calms into water
//   50–100% the water drops and he rows in from the left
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
      const gw = Math.min(W * 0.46, 250) * readToken("--jam-guitar");
      const gh = (gw * GUITAR.h) / GUITAR.w;
      const gx = W * 0.94 - gw;
      const gy = mix(16, H * 0.52 - gh * GUITAR.y, clamp(p / 0.45));
      const out = ease((p - 0.42) / 0.28);
      guitar.style.width = `${gw}px`;
      guitar.style.transform = `translate(${gx + out * (W - gx + 20)}px, ${gy - out * H * 0.25}px) scaleX(-1)`;

      // One set of lines: sound at first, water at the end
      const sx = gx + gw * GUITAR.x;
      const sy = gy + gh * GUITAR.y;
      const spread = ease((p - 0.1) / 0.34);
      const calm = ease((p - 0.42) / 0.33);
      const drop = ease((p - 0.55) / 0.4);
      const surface = H * readToken("--jam-water");
      const base = mix(mix(sy, H * 0.4, calm), surface, drop);
      const loud = H * 0.2 * readToken("--jam-sound");
      const beat = p * Math.PI * 6;
      const wave = mix(26, 96, calm);
      const yAt = (x: number, k: number) => {
        const d = sx - x;
        const sound = loud * (1 - k * 0.22) * Math.exp(-Math.abs(d) / (W * 0.6)) * (0.2 + 0.8 * Math.sin(d / 80 - beat * 0.3) ** 2);
        const height = mix(sound, 6, calm);
        return base + k * 16 * calm + height * Math.sin((d / wave) * Math.PI * 2 + beat + k * mix(0.4, 1.9, calm));
      };
      const from = sx - spread * (sx + 20);
      const to = sx + spread * (W - sx + 20);
      const trace = (k: number) => {
        let d = "";
        for (let x = from; x < to + 3; x += 3) d += `${d ? "L" : "M"}${x.toFixed(1)} ${yAt(x, k).toFixed(1)}`;
        return d;
      };
      lines.forEach((line, k) => {
        line.setAttribute("d", spread > 0 ? trace(k) : "");
        line.style.opacity = String(1 - k * 0.24);
      });

      // Boat: only what's above the waterline shows
      const row = clamp((p - 0.5) / 0.48);
      const pull = row - (Math.sin(row * Math.PI * 2 * STROKES) / (Math.PI * 2 * STROKES)) * 0.8;
      const bh = Math.min((W * 0.92 * BOAT.h) / BOAT.w, (surface - 12) / BOAT.waist);
      const bw = (bh * BOAT.w) / BOAT.h;
      const bx = mix(-bw - 10, (W - bw) / 2, pull);
      const by = surface - bh * BOAT.waist;
      const rock = Math.sin(row * Math.PI * 2 * STROKES) * 3;
      boat.setAttribute("width", String(bw));
      boat.setAttribute("height", String(bh));
      boat.setAttribute("transform", `translate(${bx} ${by}) rotate(${rock} ${bw / 2} ${bh * BOAT.waist})`);
      above.setAttribute("d", row > 0 ? `${trace(0)}L${W + 20} -60L-20 -60Z` : "");
    },
  }));

  return (
    <div ref={box} className="absolute inset-0">
      <svg aria-hidden="true" className="absolute inset-0 h-full w-full">
        <clipPath id="above-water">
          <path />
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
