"use client";

import { useImperativeHandle, useRef } from "react";
import { mix } from "@/lib/motion";
import { Iris, IRIS_HOLE, irisShape } from "./iris";

export interface SpoutHandle {
  // Everything 0 to 1: the iris open, the pipe up, bent over, and the stream flowing.
  // `over` is how high the pipe has to clear; `to` is where the stream lands.
  draw: (p: { iris: number; up: number; bend: number; pour: number; over: number; to: number }) => void;
}

interface SpoutProps {
  ref: React.Ref<SpoutHandle>;
  // The iris lies on the table, so it's drawn under the cup; the pipe goes over it.
  children: React.ReactNode;
  photo: { w: number; h: number };
}

// The café photo looks down at about 46 degrees. On the table, depth shrinks by FLAT;
// anything standing up shrinks by TALL.
export const FLAT = 0.72;
export const TALL = 0.69;
export const IRIS = { x: 1095, y: 930 };
const RADIUS = 75; // of the bend, so the tip lands 150 away, over the cup
const ARC = Math.PI * RADIUS;

// A lens iris in the table opens, a pipe rises through it, bends over the cup and fills
// it. The machinery's under the hood.
export function Spout({ ref, children, photo }: SpoutProps) {
  const table = useRef<SVGGElement>(null);
  const pipe = useRef<SVGGElement>(null);
  const tip = useRef<SVGGElement>(null);
  const stream = useRef<SVGGElement>(null);

  useImperativeHandle(ref, () => ({
    draw({ iris, up, bend, pour, over, to }) {
      const { hole, edges } = irisShape(iris);
      table.current?.querySelector('[data-iris="hole"]')?.setAttribute("points", hole);
      table.current?.querySelector('[data-iris="edges"]')?.setAttribute("d", edges);

      // Pipe: straight, then a bend that starts at `over`
      const length = over + ARC;
      const sunk = (1 - up) * (length + 60);
      let [x, z, a] = [0, -sunk, 0];
      const points: [number, number][] = [];
      const ds = 6;
      for (let s = 0; s <= length; s += ds) {
        if (z > -40) points.push([IRIS.x - x, IRIS.y - z * TALL]);
        if (s > over) a += (bend * Math.PI * ds) / ARC;
        x += Math.sin(a) * ds;
        z += Math.cos(a) * ds;
      }
      const show = up > 0.01 && points.length > 1;
      const line = (p: [number, number][]) => `M${p.map(([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`).join("L")}`;
      [pipe, tip].forEach((g) => g.current?.style.setProperty("display", show ? "" : "none"));
      if (show) {
        const d = line(points);
        pipe.current?.querySelectorAll("path").forEach((p) => p.setAttribute("d", d));
        const end = line(points.slice(-4));
        tip.current?.querySelectorAll("path").forEach((p) => p.setAttribute("d", end));
      }

      // Stream
      const [tx, ty] = points[points.length - 1] ?? [0, 0];
      const on = pour > 0 && pour < 1;
      stream.current?.style.setProperty("display", on ? "" : "none");
      if (on) {
        const t = performance.now() / 1000;
        const head = mix(ty, to, Math.min(1, pour * 14));
        const tail = mix(ty, to, Math.max(0, (pour - 0.93) / 0.07));
        const wave = Math.sin(t * 21) * 0.8;
        stream.current?.querySelectorAll("path").forEach((p) => p.setAttribute("d", `M${tx} ${tail}Q${tx + wave} ${(tail + head) / 2} ${tx - wave * 0.6} ${head}`));
        const ripple = stream.current?.querySelector("ellipse");
        const u = (t * 2.4) % 1;
        ripple?.setAttribute("cx", String(tx));
        ripple?.setAttribute("cy", String(to));
        ripple?.setAttribute("rx", String(4 + u * 18));
        ripple?.setAttribute("ry", String((4 + u * 18) * FLAT));
        ripple?.setAttribute("opacity", String(pour > 0.08 ? (1 - u) * 0.5 : 0));
      }
    },
  }));

  const view = `0 0 ${photo.w} ${photo.h}`;
  return (
    <>
      <svg viewBox={view} aria-hidden="true" className="spout">
        <g ref={table} transform={`translate(${IRIS.x} ${IRIS.y}) scale(1 ${FLAT})`}><Iris open={0} /></g>
      </svg>
      {children}
      <svg viewBox={view} aria-hidden="true" className="spout">
        <clipPath id="spout-out">
          <rect x="0" y="-400" width="1400" height={IRIS.y + 400} />
          <ellipse cx={IRIS.x} cy={IRIS.y} rx={IRIS_HOLE} ry={IRIS_HOLE * FLAT} />
        </clipPath>
        <g ref={stream} className="spout-stream"><path /><path /><ellipse /></g>
        <g clipPath="url(#spout-out)">
          <g ref={pipe} className="spout-pipe"><path /><path /><path /><path /><path /></g>
          <g ref={tip} className="spout-tip"><path /><path /><path /></g>
        </g>
      </svg>
    </>
  );
}
