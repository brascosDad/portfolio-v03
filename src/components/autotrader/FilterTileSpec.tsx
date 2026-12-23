"use client";

import { useEffect, useRef, useState } from "react";

// The suggested-filter tile as it was handed off: drawn at twice its size, with redlines
// and the design-system name of every part, then the tile at work. Autotrader's own look.
const C = { board: "#f3f4f6", dot: "#dcdfe4", tile: "#ffffff", edge: "#e3e5e9", text: "#2a2d33", soft: "#6b7078", red: "#8b2cf5", font: "var(--font-inter), 'Helvetica Neue', sans-serif" };
const S = 2; // drawn at 2x
const TILE = 140, IMG_W = 128, IMG_H = 77;

function Callout({ n, x, y, on, delay }: { n: number; x: number; y: number; on: boolean; delay: number }) {
  return (
    <span style={{ position: "absolute", left: x - 13, top: y - 13, width: 26, height: 26, borderRadius: 13, background: C.red, color: "#fff", fontSize: 13, fontWeight: 700, display: "grid", placeItems: "center", transform: on ? "scale(1)" : "scale(0)", transition: `transform .35s cubic-bezier(.3,1.6,.5,1) ${delay}s` }}>{n}</span>
  );
}

// A dimension line: arrows both ends, its size beside it
function Dim({ x, y, length, vertical, label, on, delay }: { x: number; y: number; length: number; vertical?: boolean; label: string; on: boolean; delay: number }) {
  const grow = { transform: on ? "scale(1)" : vertical ? "scaleY(0)" : "scaleX(0)", transition: `transform .45s ease ${delay}s`, transformOrigin: vertical ? "50% 0" : "0 50%" };
  return (
    <div style={{ position: "absolute", left: x, top: y, width: vertical ? 1 : length, height: vertical ? length : 1, background: C.red, ...grow }}>
      {[0, 1].map((k) => <i key={k} style={{ position: "absolute", background: C.red, ...(vertical ? { left: -5, width: 11, height: 1, top: k ? length - 1 : 0 } : { top: -5, height: 11, width: 1, left: k ? length - 1 : 0 }) }} />)}
      <span style={{ position: "absolute", whiteSpace: "nowrap", fontSize: 13, color: C.red, ...(vertical ? { right: 10, top: length / 2 - 9 } : { top: 8, left: length / 2, transform: "translateX(-50%)" }) }}>{label}</span>
    </div>
  );
}

function Tile({ car, name, sponsored, scale = 1 }: { car: string; name: string; sponsored?: boolean; scale?: number }) {
  const k = scale;
  return (
    <div style={{ position: "relative", width: TILE * k, height: (sponsored ? TILE + 28 : TILE) * k, background: C.tile, border: `1px solid ${C.edge}`, borderRadius: 6 * k, boxShadow: "0 1px 3px rgba(0,0,0,.08)" }}>
      {sponsored && (
        <div style={{ height: 28 * k, display: "flex", alignItems: "center", justifyContent: "space-between", padding: `0 ${6 * k}px`, fontSize: 9 * k, color: C.soft }}>
          Sponsored by <span style={{ width: 44 * k, height: 14 * k, borderRadius: 2 * k, background: "#d9dce1" }} />
        </div>
      )}
      <img src={car} alt="" style={{ position: "absolute", left: 6 * k, top: (sponsored ? 28 + 10 : 10) * k, width: IMG_W * k, height: IMG_H * k, objectFit: "contain" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 14 * k, textAlign: "center", fontSize: 13 * k, fontWeight: 700, color: C.text }}>{name}</div>
    </div>
  );
}

const NOTES = [
  ["Image / Auto", "Size Sm · B-W · no shadow"],
  ["Headline 3", "Secondary · Helvetica"],
  ["Body 2", "Secondary · Helvetica"],
  ["Image / Logo", "{brand} · X-Sm · {brand-color}"],
];

export function FilterTileSpec() {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => e.isIntersecting && setOn(true), { threshold: 0.35 });
    if (ref.current) watch.observe(ref.current);
    return () => watch.disconnect();
  }, []);
  const t = TILE * S;
  return (
    <div ref={ref} tabIndex={0} role="img" aria-label="Spec for the suggested filter tile, unsponsored and sponsored, with measurements and design-system names, then the tiles in use" style={{ fontFamily: C.font, color: C.text, background: C.board, backgroundImage: `radial-gradient(${C.dot} 1px, transparent 1px)`, backgroundSize: "16px 16px", borderRadius: 12, padding: "40px 24px 36px", overflowX: "auto" }}>
      <div style={{ display: "flex", justifyContent: "center", gap: 120, minWidth: 820 }}>
        {/* Unsponsored, with its redlines */}
        <div>
          <div style={{ textAlign: "center", fontSize: 18, marginBottom: 52, paddingLeft: 110 }}>Unsponsored</div>
          <div style={{ position: "relative", marginLeft: 110 }}>
            <Tile car="/images/autotrader/car-crv.webp" name="CR-V" scale={S} />
            <Dim x={-76} y={0} length={t} vertical label="140 px" on={on} delay={0.1} />
            <Dim x={-14} y={10 * S} length={IMG_H * S} vertical label="77 px" on={on} delay={0.2} />
            <Dim x={6 * S} y={t + 18} length={IMG_W * S} label="128 px" on={on} delay={0.3} />
            <Dim x={0} y={t + 52} length={t} label="140 px" on={on} delay={0.4} />
            <Callout n={1} x={t + 30} y={10 * S + (IMG_H * S) / 2} on={on} delay={0.6} />
            <Callout n={2} x={t + 30} y={t - 22 * S} on={on} delay={0.7} />
          </div>
        </div>
        {/* Sponsored */}
        <div>
          <div style={{ textAlign: "center", fontSize: 18, marginBottom: 52 }}>Sponsored</div>
          <div style={{ position: "relative" }}>
            <Tile car="/images/autotrader/car-hrv.webp" name="HR-V" sponsored scale={S} />
            <Dim x={-18} y={0} length={28 * S} vertical label="28 px" on={on} delay={0.5} />
            <Callout n={3} x={36 * S} y={-22} on={on} delay={0.8} />
            <Callout n={4} x={112 * S} y={-22} on={on} delay={0.9} />
          </div>
        </div>
      </div>
      {/* What each part is, by its design-system name */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, auto)", justifyContent: "center", gap: "0 48px", marginTop: 52, minWidth: 820 }}>
        {NOTES.map(([name, detail], i) => (
          <div key={name} style={{ display: "flex", gap: 10, alignItems: "flex-start", opacity: on ? 1 : 0, transition: `opacity .4s ease ${1 + i * 0.1}s` }}>
            <span style={{ flex: "none", width: 22, height: 22, borderRadius: 11, background: C.red, color: "#fff", fontSize: 12, fontWeight: 700, display: "grid", placeItems: "center" }}>{i + 1}</span>
            <span style={{ fontSize: 14, lineHeight: "20px" }}><b>{name}</b><br /><span style={{ color: C.soft }}>{detail}</span></span>
          </div>
        ))}
      </div>
      {/* In use */}
      <div style={{ marginTop: 48, display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 14, minWidth: 820, opacity: on ? 1 : 0, transform: on ? "none" : "translateY(10px)", transition: "opacity .5s ease 1.5s, transform .5s ease 1.5s" }}>
        <Tile car="/images/autotrader/car-crv.webp" name="CR-V" />
        <Tile car="/images/autotrader/car-hrv.webp" name="HR-V" sponsored />
        <Tile car="/images/autotrader/car-civic.webp" name="Civic" />
        <Tile car="/images/autotrader/car-accord.webp" name="Accord" />
      </div>
    </div>
  );
}
