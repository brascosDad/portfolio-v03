"use client";

import { useEffect, useState } from "react";
import { COLORS, FONTS } from "./tokens";

// Counts 0..last, waits, starts again. Stands on the last frame for anyone who asked for less motion.
export function useFrames(last: number, ms: number, hold: number) {
  const [frame, setFrame] = useState(last);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setFrame(frame >= last ? 0 : frame + 1), frame >= last ? hold : ms);
    return () => clearTimeout(timer);
  }, [frame, last, ms, hold]);
  return frame;
}

const card: React.CSSProperties = { width: 400, maxWidth: "100%", background: COLORS.surfaceLowest, padding: 24, fontFamily: FONTS.body, color: COLORS.onSurface };
const label: React.CSSProperties = { fontFamily: FONTS.display, fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: COLORS.onSurfaceVariant };

const TYPED = "Blue";
const VENUES = [["The Blue Note", "Los Angeles", "CA"], ["Bluebird Theater", "Denver", "CO"], ["The Blue Heron", "Memphis", "TN"]];

// One search fills in the rest.
export function VenueSearch() {
  const f = useFrames(9, 280, 2600);
  const picked = f >= 8;
  const on = f >= 6;
  const fields = [["City", VENUES[0][1]], ["State", VENUES[0][2]], ["Country", "US"]];
  return (
    <div style={card} aria-label="Venue search that fills in the city, state and country" role="img">
      <div style={label}>Venue</div>
      <div style={{ marginTop: 8, border: `2px solid ${COLORS.onSurface}`, padding: "12px 14px", fontSize: 18, fontWeight: 500, minHeight: 52 }}>
        {picked ? VENUES[0][0] : TYPED.slice(0, f)}{!picked && <span style={{ borderLeft: `2px solid ${COLORS.onSurface}`, marginLeft: 1 }} />}
      </div>
      <div style={{ height: 162, position: "relative" }}>
        <div style={{ opacity: !picked && f >= 2 ? 1 : 0, transition: "opacity .2s" }}>
          {VENUES.map(([name, city, state], i) => (
            <div key={name} style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "13px 14px", fontSize: 15, background: i === 0 && on ? COLORS.secondaryContainer : COLORS.surfaceLow, marginTop: 4 }}>
              <span style={{ fontWeight: 600 }}>{name}</span><span style={{ color: i === 0 && on ? COLORS.onSurface : COLORS.onSurfaceVariant }}>{city}, {state}</span>
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", inset: "22px 0 auto", display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 10, opacity: picked ? 1 : 0, transform: picked ? "none" : "translateY(10px)", transition: "opacity .3s, transform .3s" }}>
          {fields.map(([name, value]) => (
            <div key={name}>
              <div style={label}>{name}</div>
              <div style={{ marginTop: 8, background: COLORS.secondaryContainer, padding: "12px 14px", fontSize: 16, fontWeight: 600, whiteSpace: "nowrap" }}>{value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const START = 5;

// Dates come first, and they come in ranges.
export function TourDates() {
  const f = useFrames(8, 170, 2600);
  const days = [null, ...Array.from({ length: 31 }, (_, i) => i + 1), null, null, null];
  return (
    <div style={card} aria-label="Choosing a range of tour dates" role="img">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={{ fontFamily: FONTS.display, fontSize: 22, fontWeight: 700 }}>March 2027</span>
        <span style={{ fontSize: 14, fontWeight: 600 }}>Mar {START} → {START + f}</span>
      </div>
      <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 3, textAlign: "center", fontSize: 15 }}>
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i} style={{ ...label, letterSpacing: 0, paddingBottom: 4 }}>{d}</span>)}
        {days.map((day, i) => {
          const end = day === START || day === START + f;
          const inside = day !== null && day > START && day < START + f;
          return (
            <span key={i} style={{ height: 40, lineHeight: "40px", fontWeight: end ? 700 : 400, background: end ? COLORS.secondaryContainer : inside ? "rgba(252, 212, 0, 0.35)" : "transparent", transition: "background .2s" }}>{day}</span>
          );
        })}
      </div>
    </div>
  );
}
