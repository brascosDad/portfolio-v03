"use client";

import { useFrames } from "../yonas-media/reel/YonasDetails";

// Recreated from the animation I made for Cardlytics.
const INK = "#16202B";
const CELL: Record<string, string> = { ".": "#2A333E", b: "#2F4668", g: "#5BC46B", G: "#56D62D", o: "#FF6B33" };
const DAYS = ["....bb.", ".g.bbb.", ".bbGGo.", "..bbbbb", ".bbbob.", ".ob.bb."];

const panel: React.CSSProperties = { width: 380, maxWidth: "100%", color: "#fff", fontFamily: "var(--font-hanken), sans-serif" };
const head = (title: string) => (
  <div style={{ marginBottom: 20 }}>
    <div style={{ fontSize: 24, fontWeight: 700 }}>{title}</div>
    <div style={{ fontSize: 15, opacity: 0.7 }}>April</div>
  </div>
);

export function Performance() {
  const f = useFrames(14, 90, 3200);
  return (
    <div style={panel} role="img" aria-label="April performance, day by day">
      {head("Performance")}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6 }}>
        {DAYS.flatMap((row, y) => [...row].map((c, x) => {
          const on = x + y * 0.5 < f;
          return <span key={`${x}${y}`} style={{ aspectRatio: "1.15", background: on ? CELL[c] : CELL["."], transform: on ? "none" : "scale(.6)", opacity: on ? 1 : 0.35, transition: "all .35s" }} />;
        }))}
      </div>
    </div>
  );
}

const STATS = [{ value: 56, label: "Impressions", up: 7 }, { value: 5, label: "Conversions", up: 3 }];

export function Impact() {
  const f = useFrames(24, 45, 3600);
  return (
    <div style={panel} role="img" aria-label="April impact: 56 thousand impressions, 5 thousand conversions">
      {head("Impact")}
      <div style={{ display: "grid", gap: 14 }}>
        {STATS.map(({ value, label, up }) => (
          <div key={label} style={{ background: "#25303B", padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 60, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{Math.round((value * f) / 24)}<span style={{ fontSize: 26 }}>K</span></span>
            <span style={{ fontSize: 18, fontWeight: 700 }}>{label}<span style={{ display: "block", fontSize: 15, color: CELL.G }}>▲ {up}%</span></span>
          </div>
        ))}
      </div>
    </div>
  );
}

// The validation tool, close enough to read.
export function ValidationTool() {
  return (
    <div style={{ background: INK }} className="absolute inset-0 overflow-hidden">
      <video autoPlay loop muted playsInline aria-label="The validation tool" style={{ position: "absolute", width: "124%", maxWidth: "none", left: "-12%", top: "-2%", filter: "none" }}>
        <source src="/videos/CDLX-TQ-animation.mov" />
      </video>
    </div>
  );
}
