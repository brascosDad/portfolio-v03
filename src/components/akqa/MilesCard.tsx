"use client";

import { span, useClock } from "../use-clock";

// The airline's own look, from the AKQA work: a miles gauge and the stacked bar under it.
const C = { card: "#ffffff", track: "#e3e3e3", rollover: "#9b9b9b", earned: "#3d379b", upcoming: "#b9b1f7", text: "#2b2b2b", soft: "#6b6b6b", font: "var(--font-inter), 'Helvetica Neue', sans-serif" };
const PARTS = [
  { name: "Rollover", miles: 334, color: C.rollover },
  { name: "Earned", miles: 253, color: C.earned },
  { name: "Upcoming", miles: 363, color: C.upcoming },
];
const GAUGE_MAX = 2400;
const BAR_MAX = 1900;
const GROW = 0.75; // seconds each part takes
const AT = (i: number) => 0.4 + i * 0.95;

// A number whose digits roll like an odometer while it counts
function Rolling({ value, size }: { value: number; size: number }) {
  const digits = Math.max(1, String(Math.floor(value)).length);
  return (
    <span style={{ display: "inline-flex", height: size * 1.15, overflow: "hidden", fontVariantNumeric: "tabular-nums" }}>
      {Array.from({ length: digits }, (_, k) => {
        const place = 10 ** (digits - 1 - k);
        // Only the last digit moves smoothly; the others step when it wraps
        const v = k === digits - 1 ? (value / place) % 10 : Math.floor(value / place) % 10;
        return (
          <span key={k} style={{ display: "flex", flexDirection: "column", transform: `translateY(${-v * size * 1.15}px)` }}>
            {Array.from({ length: 11 }, (_, n) => <span key={n} style={{ height: size * 1.15, lineHeight: `${size * 1.15}px` }}>{n % 10}</span>)}
          </span>
        );
      })}
    </span>
  );
}

export function MilesCard() {
  const [ref, t] = useClock(6.4, 5);
  const fade = 1 - span(t, 5.9, 6.3);
  const grown = PARTS.map((p, i) => p.miles * span(t, AT(i), AT(i) + GROW) * fade);
  const total = grown.reduce((a, b) => a + b, 0);
  // The gauge: three quarters of a circle, open at the bottom
  const R = 70, W = 16, SWEEP = 270;
  const arc = (a0: number, a1: number) => {
    const p = (a: number) => [100 + R * Math.cos(((a + 135) * Math.PI) / 180), 100 + R * Math.sin(((a + 135) * Math.PI) / 180)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `M${x0} ${y0} A${R} ${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
  };
  const ends = grown.map((_, i) => grown.slice(0, i + 1).reduce((a, b) => a + b, 0));
  const box: React.CSSProperties = { background: C.card, borderRadius: 18, padding: 22, boxShadow: "0 1px 2px rgba(0,0,0,.06)" };
  return (
    <div ref={ref} role="img" aria-label="Miles: 334 rolled over, 253 earned, 363 upcoming, 950 in all" style={{ width: 300, maxWidth: "100%", display: "grid", gap: 22, fontFamily: C.font, color: C.text }}>
      <div style={{ ...box, display: "grid", placeItems: "center" }}>
        <svg viewBox="0 0 200 180" width="200" aria-hidden>
          <path d={arc(0, SWEEP)} fill="none" stroke={C.track} strokeWidth={W} />
          {grown.map((m, i) => {
            const a0 = ((ends[i] - m) / GAUGE_MAX) * SWEEP;
            const a1 = (ends[i] / GAUGE_MAX) * SWEEP;
            return a1 - a0 > 0.2 ? <path key={i} d={arc(a0, a1)} fill="none" stroke={PARTS[i].color} strokeWidth={W} /> : null;
          })}
          <foreignObject x="40" y="68" width="120" height="70">
            <div style={{ textAlign: "center", fontFamily: C.font }}>
              <div style={{ fontSize: 26, fontWeight: 500, display: "flex", justifyContent: "center" }}><Rolling value={total} size={26} /></div>
              <div style={{ fontSize: 14, color: C.soft }}>Miles</div>
            </div>
          </foreignObject>
        </svg>
      </div>
      <div style={box}>
        <div style={{ display: "flex", height: 14, background: C.track, overflow: "hidden" }}>
          {grown.map((m, i) => <span key={i} style={{ width: `${(m / BAR_MAX) * 100}%`, background: PARTS[i].color }} />)}
        </div>
        <div style={{ marginTop: 18, display: "grid", gap: 10, fontSize: 17 }}>
          {PARTS.map((p, i) => (
            <div key={p.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <i style={{ width: 10, height: 10, borderRadius: 2, background: p.color }} />
                {p.name}
              </span>
              <span style={{ opacity: grown[i] > 0.5 ? 1 : 0, transition: "opacity .15s" }}><Rolling value={grown[i]} size={17} /></span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
