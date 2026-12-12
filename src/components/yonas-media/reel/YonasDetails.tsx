"use client";

import { useEffect, useState } from "react";
import { span, useClock, useNarrow } from "../../use-clock";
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

const card: React.CSSProperties = { width: 400, maxWidth: "100%", background: COLORS.surfaceLowest, padding: 24, fontFamily: FONTS.body, color: COLORS.onSurface, position: "relative" };
const label: React.CSSProperties = { fontFamily: FONTS.display, fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: COLORS.onSurfaceVariant };
const PREVIEW = "rgba(252, 212, 0, 0.3)";

function Cursor({ left, top, pressed }: { left: string; top: number; pressed: number }) {
  return (
    <div style={{ position: "absolute", left, top, transition: "left .16s cubic-bezier(.3,.7,.3,1), top .16s cubic-bezier(.3,.7,.3,1)", pointerEvents: "none", zIndex: 2 }}>
      <span style={{ position: "absolute", left: -14, top: -14, width: 28, height: 28, borderRadius: "50%", border: `2px solid ${COLORS.onSurface}`, opacity: pressed * 0.5, transform: `scale(${1.4 - pressed * 0.6})` }} />
      <svg width="16" height="20" viewBox="0 0 16 20" style={{ position: "absolute", left: -2, top: -2, transform: `scale(${1 - pressed * 0.12})`, transformOrigin: "2px 2px" }} aria-hidden>
        <path d="M2 2 L2 16 L6 12.5 L8.8 18 L11.2 17 L8.5 11.5 L13.5 11.5 Z" fill={COLORS.onSurface} stroke={COLORS.surfaceLowest} strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

// How hard a click is still pressing, 0 to 1, for clicks at the given times
const press = (t: number, clicks: number[]) => clicks.reduce((p, at) => Math.max(p, t >= at && t < at + 0.28 ? 1 - (t - at) / 0.28 : 0), 0);

const TYPED = "Blue";
const VENUES = [["The Blue Note", "Los Angeles", "CA"], ["Bluebird Theater", "Denver", "CO"], ["The Blue Heron", "Memphis", "TN"]];
const FIELDS = [["City", "Los Angeles"], ["State", "CA"], ["Country", "US"]];
const PICK = 1.95;
const FILL = (i: number) => 2.45 + i * 0.24;

// One search fills in the rest. Just the interface: type, pick, and the fields fill.
export function VenueSearch() {
  const [ref, t] = useClock(7.2, 6.5);
  const typed = TYPED.slice(0, Math.max(0, Math.min(4, Math.floor((t - 0.35) / 0.16) + 1)));
  const listed = t > 0.95 && t < PICK + 0.05;
  const picked = t >= PICK;
  const cursorRow = t < 1.35 ? 2 : 0;
  // Phone version: less padding, each suggestion on two lines (venue over city), and
  // City gets its own row with State and Country under it, so nothing is squeezed
  const narrow = useNarrow(ref);
  return (
    <div ref={ref} style={{ ...card, width: "100%", minHeight: narrow ? 270 : 300, padding: narrow ? 20 : 32 }} aria-label="Pick a venue and its city, state and country fill themselves in" role="img">
      <div>
        <div style={label}>Venue</div>
        <div style={{ marginTop: 8, border: `2px solid ${COLORS.onSurface}`, padding: "11px 14px", fontSize: narrow ? 17 : 18, fontWeight: 500, height: 50, whiteSpace: "nowrap", overflow: "hidden" }}>
          {picked ? VENUES[0][0] : typed}
          {!picked && <span style={{ borderLeft: `2px solid ${COLORS.onSurface}`, marginLeft: 1, opacity: Math.floor(t * 3) % 2 ? 0.2 : 1 }} />}
        </div>
        {/* The list opens over the fields below it, like a real autocomplete, so nothing moves */}
        <div style={{ position: "relative", height: 0, zIndex: 3 }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, background: COLORS.surfaceLowest, boxShadow: listed ? "0 10px 24px rgb(0 0 0 / 0.14)" : "none", padding: "0 0 4px", opacity: listed ? 1 : 0, transform: listed ? "none" : "translateY(-6px)", transition: "opacity .15s, transform .15s", pointerEvents: "none" }}>
            {VENUES.map(([name, city, state], i) => {
              const at = name.indexOf("Blue");
              const lit = i === 0 && t > 1.45;
              return (
                <div key={name} style={{ display: "flex", flexDirection: narrow ? "column" : "row", justifyContent: "space-between", gap: narrow ? 2 : 10, padding: narrow ? "8px 12px" : "12px 14px", fontSize: 15, background: lit ? COLORS.secondaryContainer : COLORS.surfaceLow, marginTop: 4, transition: "background .12s" }}>
                  <span style={{ whiteSpace: "nowrap" }}>{name.slice(0, at)}<b>{name.slice(at, at + typed.length)}</b>{name.slice(at + typed.length)}</span>
                  <span style={{ color: COLORS.onSurfaceVariant, fontSize: narrow ? 12 : 15, whiteSpace: "nowrap" }}>{city}, {state}</span>
                </div>
              );
            })}
          </div>
          {listed && <Cursor left={`${cursorRow === 0 ? 40 : 70}%`} top={narrow ? (cursorRow === 0 ? 24 : 110) : cursorRow === 0 ? 26 : 120} pressed={press(t, [PICK - 0.15])} />}
        </div>
        <div style={{ marginTop: narrow ? 22 : 28, display: "grid", gridTemplateColumns: narrow ? "1fr 1fr" : "2fr 1fr 1fr", gap: narrow ? "14px 10px" : 10 }}>
          {FIELDS.map(([name, value], i) => {
            const k = t - FILL(i);
            const on = k >= 0;
            // Light yellow says "this field just changed". It holds, then all three set
            // together like the sun going down: the yellow sinks from the top of each field
            // and is gone, leaving the plain white field with its value.
            const SET = FILL(FIELDS.length - 1) + 2; // two seconds after the last one lands
            const up = on ? Math.min(1, k / 0.15) : 0;
            const sink = span(t, SET, SET + 1.1); // 0 to 1 as the yellow sinks out
            const line = -30 + sink * 130; // where the top of the yellow is, in % down the field
            const wash = `linear-gradient(to bottom, rgba(252, 212, 0, 0) ${line}%, rgba(252, 212, 0, ${(0.42 * up).toFixed(3)}) ${line + 30}%)`;
            return (
              <div key={name} style={{ gridColumn: narrow && i === 0 ? "1 / -1" : undefined }}>
                <div style={label}>{name}</div>
                <div style={{ marginTop: 8, height: 46, overflow: "hidden", position: "relative", background: `${wash}, ${on ? COLORS.surfaceLowest : COLORS.surfaceLow}`, border: `1px solid ${COLORS.outlineVariant}`, padding: narrow ? "11px 12px" : "11px 14px", fontSize: 16, fontWeight: 600, whiteSpace: "nowrap" }}>
                  <span style={{ display: "inline-block", transform: `translateY(${on ? Math.max(0, 1 - k / 0.18) * 24 : 24}px)`, opacity: on ? 1 : 0 }}>{value}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Slower than it was: the ranges were going by before you could read them
const SLOW = 1.6;

// Tour dates come in ranges. A short one fills with a quick wave. A long one runs into
// next month: the calendar turns the page, and only then does a summary appear, because
// the start is no longer on screen.
const MONTHS = [{ name: "March 2027", short: "Mar", offset: 1, days: 31 }, { name: "April 2027", short: "Apr", offset: 4, days: 30 }];
type Step = { at: number; m: number; d: number; click?: boolean };
const SHORT: Step[] = [{ at: 0, m: 0, d: 4 }, { at: 0.3, m: 0, d: 5 }, { at: 0.5, m: 0, d: 5, click: true }, { at: 0.7, m: 0, d: 6 }, { at: 0.85, m: 0, d: 7 }, { at: 1.0, m: 0, d: 8 }, { at: 1.2, m: 0, d: 8, click: true }];
const LONG: Step[] = [{ at: 3.0, m: 0, d: 15 }, { at: 3.25, m: 0, d: 22 }, { at: 3.45, m: 0, d: 22, click: true }, { at: 3.65, m: 0, d: 25 }, { at: 3.8, m: 0, d: 28 }, { at: 3.95, m: 0, d: 31 }, { at: 4.25, m: 1, d: 1 }, { at: 4.45, m: 1, d: 5 }, { at: 4.6, m: 1, d: 8 }, { at: 4.75, m: 1, d: 12 }, { at: 5.0, m: 1, d: 12, click: true }];
const ord = (m: number, d: number) => m * 31 + d;
const WAVE = 0.022; // seconds between days as a range fills

export function TourDates() {
  const [ref, clock] = useClock(8.4 * SLOW, 2.4 * SLOW);
  const t = clock / SLOW;
  const steps = t < 2.8 ? SHORT : LONG;
  const now = [...steps].reverse().find((s) => s.at <= t) ?? steps[0];
  const clicks = steps.filter((s) => s.click && s.at <= t);
  const [from, to] = clicks;
  const month = MONTHS[now.m];
  const end = to ? ord(to.m, to.d) : from ? ord(now.m, now.d) : -1;
  const start = from ? ord(from.m, from.d) : -1;
  const turned = steps === LONG ? t - 4.25 : -1;
  const flip = turned >= 0 && turned < 0.22 ? (1 - turned / 0.22) * 90 : 0;
  const away = from && from.m !== now.m;
  const nights = to ? end - start : 0;
  const cells = [...Array(month.offset).fill(null), ...Array.from({ length: month.days }, (_, i) => i + 1)];
  const col = (month.offset + now.d - 1) % 7;
  const row = Math.floor((month.offset + now.d - 1) / 7);
  return (
    <div ref={ref} style={card} aria-label="Choosing tour dates: a short range, then one that runs into the next month" role="img">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 30, perspective: 400 }}>
        <span style={{ fontFamily: FONTS.display, fontSize: 22, fontWeight: 700, display: "inline-block", transform: `rotateX(${flip}deg)`, transformOrigin: "50% 0" }}>{month.name}</span>
        <span style={{ fontSize: 13, fontWeight: 600, padding: "4px 10px", background: to ? COLORS.secondaryContainer : PREVIEW, opacity: away ? 1 : 0, transform: away ? "none" : "translateY(-4px)", transition: "opacity .2s, transform .2s, background .2s" }}>
          {from && `${MONTHS[from.m].short} ${from.d} – ${to ? `${MONTHS[to.m].short} ${to.d} · ${nights + 1} days` : "…"}`}
        </span>
      </div>
      <div style={{ position: "relative", marginTop: 16, display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 3, textAlign: "center", fontSize: 15 }}>
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i} style={{ ...label, letterSpacing: 0, paddingBottom: 4, height: 22 }}>{d}</span>)}
        {cells.map((day, i) => {
          // Blank days before the 1st carry the range in from last month
          const o = day === null ? (now.m ? ord(now.m, 0) : -99) : ord(now.m, day);
          const inside = start >= 0 && o >= start && o <= end && !(day === null && start > ord(now.m, 0));
          const tip = day !== null && (o === start || (o === end && from));
          const filled = to && inside && t >= to.at + Math.max(0, o - start) * WAVE * (end - start > 12 ? 0.6 : 1);
          return (
            <span key={i} style={{ height: 40, lineHeight: "40px", fontWeight: tip ? 700 : 400, background: tip ? COLORS.secondaryContainer : filled ? COLORS.secondaryContainer : inside ? PREVIEW : "transparent", transform: filled && t - to!.at < 0.6 ? `scale(${1 + Math.max(0, 0.08 - (t - to!.at - Math.max(0, o - start) * WAVE) * 0.4)})` : "none", transition: "background .12s" }}>{day}</span>
          );
        })}
        <Cursor left={`${((col + 0.5) / 7) * 100}%`} top={22 + 3 + row * 43 + 22} pressed={press(t, steps.filter((s) => s.click).map((s) => s.at))} />
      </div>
    </div>
  );
}
