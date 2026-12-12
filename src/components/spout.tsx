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
const REACH = 150; // from the iris across to the middle of the cup

// A lens iris in the table opens, a pipe rises through it, swings out over the cup and
// fills it, all drawn from straight above. The machinery's under the hood.
export function Spout({ ref, children, photo }: SpoutProps) {
  const table = useRef<SVGGElement>(null);
  const pipe = useRef<SVGGElement>(null);
  const tip = useRef<SVGGElement>(null);
  const stream = useRef<SVGGElement>(null);

  useImperativeHandle(ref, () => ({
    draw({ iris, up, bend, pour, over, to }) {
      const { hole, edges, blades } = irisShape(iris);
      table.current?.querySelector('[data-iris="hole"]')?.setAttribute("points", hole);
      table.current?.querySelector('[data-iris="edges"]')?.setAttribute("d", edges);
      table.current?.querySelectorAll('[data-iris="blades"] path').forEach((p, k) => p.setAttribute("d", blades[k]));

      // Seen straight down, like everything else I draw: the pipe coming up is just its
      // nozzle getting closer, and only the part that bends over has any length. It swings
      // out flat across the table to the middle of the cup.
      const t = performance.now() / 1000;
      const [cx, cy] = [IRIS.x - REACH, to];
      const swing = Math.sin((bend * Math.PI) / 2);
      const [ex, ey] = [mix(IRIS.x, cx, swing), mix(IRIS.y, cy, swing)];
      // A gooseneck bows a little to one side
      const [nx, ny] = [-(cy - IRIS.y), cx - IRIS.x];
      const bow = 0.12 * swing;
      const [qx, qy] = [(IRIS.x + ex) / 2 + nx * bow, (IRIS.y + ey) / 2 + ny * bow];
      const show = up > 0.01;
      [pipe, tip].forEach((g) => g.current?.style.setProperty("display", show ? "" : "none"));
      if (show) {
        const d = swing > 0.02 ? `M${IRIS.x} ${IRIS.y}Q${qx.toFixed(1)} ${qy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}` : "";
        pipe.current?.querySelectorAll("path").forEach((p) => p.setAttribute("d", d));
        const r = 2 + 4 * up; // nearer as it rises
        const ring = `M${(ex - r).toFixed(1)} ${ey.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
        tip.current?.querySelectorAll("path").forEach((p) => p.setAttribute("d", ring));
      }

      // From above, the stream is hidden behind the nozzle. You see the cup fill: rings
      // spreading out from under it.
      const on = pour > 0 && pour < 1;
      stream.current?.style.setProperty("display", on ? "" : "none");
      if (on) {
        stream.current?.querySelectorAll("path").forEach((p) => p.setAttribute("d", ""));
        stream.current?.querySelectorAll("circle").forEach((ripple, k) => {
          const u = (t * 2.4 + k / 2) % 1;
          ripple.setAttribute("cx", String(ex));
          ripple.setAttribute("cy", String(ey));
          ripple.setAttribute("r", String(10 + u * 20));
          ripple.setAttribute("opacity", String(pour > 0.08 ? (1 - u) * 0.6 : 0));
        });
      }
    },
  }));

  const view = `0 0 ${photo.w} ${photo.h}`;
  return (
    <>
      <svg viewBox={view} aria-hidden="true" className="spout">
        <g ref={table} transform={`translate(${IRIS.x} ${IRIS.y})`}><Iris open={0} /></g>
      </svg>
      {children}
      <svg viewBox={view} aria-hidden="true" className="spout">
        <clipPath id="spout-out">
          <rect x="0" y="-400" width="1400" height={IRIS.y + 400} />
          <circle cx={IRIS.x} cy={IRIS.y} r={IRIS_HOLE} />
        </clipPath>
        <g ref={stream} className="spout-stream"><path /><path /><circle /><circle /></g>
        <g>
          <g ref={pipe} className="spout-pipe"><path /><path /><path /><path /><path /></g>
          <g ref={tip} className="spout-tip"><path /><path /><path /></g>
        </g>
      </svg>
    </>
  );
}
