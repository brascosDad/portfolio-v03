"use client";

import { useEffect, useRef, useState } from "react";
import { span, useClock } from "../use-clock";
import { DeviceFrame } from "../device-frame";

// Autotrader's search results, rebuilt from the recording so the moment after you pick a
// model can be timed: you click Accord, the ACCORD chip drops into the filter box, and
// the instant it lands the page scrolls on to what comes next. The model tiles slide up
// and out and the Accord trims come up from below, the sidebar does the same, and the
// results narrow from 13 to 6. Photos are cut from the recording.
const C = { ink: "#1f1f1f", soft: "#5b5b5b", line: "#cfcfcf", edge: "#e3e3e3", navy: "#002c5b", chip: "#d6dbe6", green: "#1e8a3a", page: "#ffffff", font: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif" };
const W = 1430, H = 974;
const IMG = "/images/autotrader/srp";
const LOOP = 9;
const T = { click: 1.6, drop: 1.7, landed: 1.98, scroll: 1.98, scrolled: 2.3, results: 2.3, fadeOut: 8.4 };
const XS = [76, 298, 520, 742];
const CX = [403, 729, 1055];
const MODELS = ["Accord", "CR-V", "Civic", "HR-V"];
const TRIMS = ["EX-L", "Sport", "Sport-L", "SE"];
const BEFORE = [
  { name: "2016 Honda HR-V", trim: "Sport", price: "$26,888", deal: true, dealer: "Stonecrest Honda", miles: "12 miles from 30307" },
  { name: "2016 Honda CR-V", trim: "Touring", price: "$34,988", dealer: "Hendrick Honda", miles: "12 miles from 30307" },
  { name: "2016 Honda HR-V", trim: "Travel", price: "$34,799", dealer: "Stivers Honda", miles: "5 miles from 30307" },
];
const AFTER = [
  { name: "2022 Honda Accord", trim: "EX-L", price: "$21,685", deal: true, dealer: "Curry Honda", miles: "6 miles from 30307" },
  { name: "2024 Honda Accord", trim: "Sport", price: "$45,988", dealer: "Cater Honda", miles: "7 miles from 30307" },
  { name: "2022 Honda Accord", trim: "Sport-L", price: "$52,966", deal: true, dealer: "Nalley Honda", miles: "12 miles from 30307" },
];

const ease = (x: number) => 1 - (1 - x) ** 3;
// Overshoots a touch and settles, like something dropped into place
const drop = (x: number) => (x >= 1 ? 1 : 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2);

function Chevron({ up }: { up?: boolean }) {
  return <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><path d={up ? "m3 10 5-5 5 5" : "m3 6 5 5 5-5"} stroke={C.ink} strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
function Box() {
  return <span style={{ width: 18, height: 18, border: `1.5px solid ${C.ink}`, borderRadius: 2, display: "inline-block" }} />;
}
function Chip({ label, style }: { label: string; style?: React.CSSProperties }) {
  return (
    <span style={{ position: "absolute", top: 471, height: 28, display: "flex", alignItems: "center", gap: 8, padding: "0 10px 0 8px", background: C.chip, borderRadius: 3, fontSize: 16, color: C.ink, letterSpacing: "0.02em", ...style }}>
      {label}
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="m2 2 8 8M10 2 2 10" stroke={C.ink} strokeWidth="1.6" strokeLinecap="round" /></svg>
    </span>
  );
}

function Tiles({ names, kind, y, pressed }: { names: string[]; kind: "model" | "trim"; y: number; pressed?: number }) {
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: "100%", transform: `translateY(${y}px)` }}>
      <div style={{ position: "absolute", left: 76, top: 196, fontSize: 16, color: C.soft }}>{kind === "model" ? "Honda Models" : "Honda Accord Trims"}</div>
      {names.map((n, i) => (
        <div key={n} style={{ position: "absolute", left: XS[i], top: 234, width: 206, height: 147, background: C.page, boxShadow: "0 1px 4px rgba(0,0,0,.14)", borderRadius: 3, transform: i === 0 && pressed ? `scale(${1 - pressed * 0.03})` : "none" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${IMG}/${kind}-${i}.webp`} alt="" style={{ position: "absolute", left: 8, top: 4, width: 190, height: 98 }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 112, textAlign: "center", fontSize: 17, fontWeight: 600, color: C.ink }}>{n}</div>
        </div>
      ))}
    </div>
  );
}

function Card({ i, car, set, opacity }: { i: number; car: (typeof BEFORE)[number]; set: "before" | "after"; opacity: number }) {
  return (
    <div style={{ position: "absolute", left: CX[i], top: 463, width: 301, height: 442, border: `1px solid ${C.line}`, borderRadius: 6, background: C.page, overflow: "hidden", opacity }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${IMG}/${set}-${i}.webp`} alt="" style={{ display: "block", width: 299, height: 224 }} />
      <div style={{ padding: "16px 7px 0", lineHeight: 1.2 }}>
        <div style={{ fontSize: 17, fontWeight: 700, color: C.ink }}>{car.name}</div>
        <div style={{ marginTop: 4, fontSize: 16, color: C.soft }}>{car.trim}</div>
        <div style={{ marginTop: 16, fontSize: 16, fontWeight: 700, color: car.deal ? C.green : C.ink }}>{car.price}</div>
        <div style={{ marginTop: 16, fontSize: 16, fontWeight: 700, color: C.soft }}>{car.dealer}</div>
        <div style={{ marginTop: 4, fontSize: 15, color: C.soft }}>{car.miles}</div>
        <div style={{ marginTop: 14, height: 36, border: `1px solid ${C.soft}`, borderRadius: 2, display: "grid", placeItems: "center", fontSize: 16, fontWeight: 700, color: C.ink }}>Check Availability</div>
      </div>
    </div>
  );
}

function Screen({ t }: { t: number }) {
  const fade = t < 0.3 ? span(t, 0, 0.3) : 1 - span(t, T.fadeOut, LOOP - 0.05);
  const dropped = drop(span(t, T.drop, T.landed));
  const sc = ease(span(t, T.scroll, T.scrolled)); // the scroll on to the trims, right as the chip lands
  const swap = (i: number) => ease(span(t, T.results + i * 0.08, T.results + 0.3 + i * 0.08));
  const count = Math.round(13 - 7 * ease(span(t, T.results, T.results + 0.45)));
  const pressed = t >= T.click && t < T.click + 0.25 ? 1 - (t - T.click) / 0.25 : 0;
  const ROW = 200; // how far the tile row travels
  const SIDE = 340;
  const at = t < T.click - 0.6 ? { x: 520, y: 440 } : t < T.scrolled + 0.6 ? { x: 172, y: 338 } : { x: 168, y: 360 };
  return (
    <div style={{ position: "absolute", inset: 0, background: C.page, fontFamily: C.font, color: C.ink, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, opacity: fade }}>
        {/* Header */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 52, borderBottom: `1px solid ${C.edge}` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${IMG}/logo.webp`} alt="" style={{ position: "absolute", left: 76, top: 8, width: 160, height: 34 }} />
          <div style={{ position: "absolute", left: 308, top: 15, display: "flex", gap: 27, fontSize: 16, color: C.navy }}>
            {["Used Cars", "New Cars", "Private Seller Cars", "Sell My Car", "Instant Cash Offer", "Research and Reviews", "Find Local Dealers"].map((n) => <span key={n}>{n}</span>)}
          </div>
          <svg style={{ position: "absolute", left: 1330, top: 13 }} width="26" height="26" viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r="10" stroke={C.navy} strokeWidth="1.8" fill="none" /><circle cx="12" cy="10" r="3.4" stroke={C.navy} strokeWidth="1.8" fill="none" /><path d="M6 18.5c1.6-2.2 3.6-3.2 6-3.2s4.4 1 6 3.2" stroke={C.navy} strokeWidth="1.8" fill="none" /></svg>
        </div>
        <div style={{ position: "absolute", left: 76, top: 85, fontSize: 16 }}>Cars for Sale &nbsp;&gt;&nbsp; Honda</div>
        <div style={{ position: "absolute", left: 76, top: 112, fontSize: 40, fontWeight: 700, letterSpacing: "-0.01em" }}>Honda cars for sale in Atlanta, GA</div>
        <div style={{ position: "absolute", left: 1239, top: 122, width: 117, height: 40, border: `1px solid ${C.soft}`, borderRadius: 2, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontSize: 17, fontWeight: 600 }}>
          <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden><path d="M1 2h18M1 7h12M1 12h7" stroke={C.ink} strokeWidth="2" strokeLinecap="round" /></svg>Sort
        </div>
        {/* Models, then trims, scrolling past each other */}
        <div style={{ position: "absolute", left: 0, top: 186, width: 980, height: 206, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: -186, width: "100%", height: 600 }}>
            <Tiles names={MODELS} kind="model" y={-sc * ROW} pressed={pressed} />
            <Tiles names={TRIMS} kind="trim" y={(1 - sc) * ROW} />
          </div>
        </div>
        {/* Filters */}
        <div style={{ position: "absolute", left: 78, top: 422, display: "flex", alignItems: "center", gap: 12, fontSize: 22, fontWeight: 600 }}>
          <svg width="22" height="16" viewBox="0 0 22 16" aria-hidden><path d="M1 2h20M4 8h14M8 14h6" stroke={C.ink} strokeWidth="2" strokeLinecap="round" /></svg>Filters
        </div>
        {/* The same light stroke as every other panel in the sidebar */}
        <div style={{ position: "absolute", left: 76, top: 463, width: 302, height: 160, border: `1px solid ${C.line}`, borderRadius: 2 }} />
        <Chip label="HONDA" style={{ left: 84 }} />
        <Chip label="ACCORD" style={{ left: 210, opacity: span(t, T.drop, T.drop + 0.08), transform: `translateY(${(1 - dropped) * -56}px)` }} />
        <div style={{ position: "absolute", left: 84, top: 575, width: 286, height: 40, border: `1px solid ${C.soft}`, borderRadius: 2, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontSize: 17, fontWeight: 600, lineHeight: 1 }}>
          {/* Heart and words share one center line */}
          <svg width="20" height="18" viewBox="2 2 20 19" style={{ display: "block" }} aria-hidden><path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z" stroke={C.ink} strokeWidth="1.8" fill="none" strokeLinejoin="round" /></svg>
          <span style={{ display: "block" }}>Save Search</span>
        </div>
        {/* The sidebar scrolls on to Trim the same way */}
        <div style={{ position: "absolute", left: 70, top: 636, width: 316, height: H - 636, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 6, top: 3, width: 302, transform: `translateY(${-sc * SIDE}px)` }}>
            <div style={{ border: `1px solid ${C.line}`, borderRadius: 2, padding: "12px 8px", height: 336, overflow: "hidden" }}>
              <div style={{ fontSize: 19 }}>Location</div>
              <div style={{ marginTop: 14, display: "flex", gap: 8 }}>
                <span style={{ flex: 1.5, border: `1px solid ${C.soft}`, borderRadius: 2, padding: "4px 8px", fontSize: 16, lineHeight: 1.5 }}>Search Within<br />50 miles</span>
                <span style={{ flex: 1, border: `1px solid ${C.soft}`, borderRadius: 2, padding: "4px 8px", fontSize: 16, lineHeight: 1.5 }}>ZIP<br />30350</span>
              </div>
              {["Year", "Make", "Model"].map((n) => (
                <div key={n} style={{ marginTop: 18, paddingTop: 12, borderTop: `1px solid ${C.line}`, display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 19 }}>
                  <span>{n}{n === "Make" && <span style={{ marginLeft: 8, display: "inline-grid", placeItems: "center", width: 20, height: 20, borderRadius: 10, background: C.chip, fontSize: 12 }}>1</span>}</span>
                  <Chevron up={n === "Model"} />
                </div>
              ))}
              {["Accord", "Civic"].map((n) => <div key={n} style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 12, fontSize: 16 }}><Box />{n}</div>)}
            </div>
            <div style={{ marginTop: 4, border: `1px solid ${C.line}`, borderRadius: 2, padding: "14px 8px", height: 336 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 19 }}>Trim<Chevron up /></div>
              {TRIMS.map((n) => <div key={n} style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 12, fontSize: 16 }}><Box />{n}</div>)}
            </div>
          </div>
        </div>
        {/* Results */}
        <div style={{ position: "absolute", left: 403, top: 420, fontSize: 24, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{count} Results</div>
        {BEFORE.map((car, i) => <Card key={`b${i}`} i={i} car={car} set="before" opacity={1 - swap(i)} />)}
        {AFTER.map((car, i) => <Card key={`a${i}`} i={i} car={car} set="after" opacity={swap(i)} />)}
        {CX.map((x, i) => (
          <div key={x} style={{ position: "absolute", left: x, top: 931, width: 301, height: 60, border: `1px solid ${C.line}`, borderRadius: 6, overflow: "hidden" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${IMG}/before-next-${i}.webp`} alt="" style={{ position: "absolute", width: 299, height: 42, opacity: 1 - swap(i) }} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${IMG}/after-next-${i}.webp`} alt="" style={{ position: "absolute", width: 299, height: 42, opacity: swap(i) }} />
          </div>
        ))}
        {/* Cursor */}
        <svg width="22" height="28" viewBox="0 0 16 20" style={{ position: "absolute", left: at.x, top: at.y, zIndex: 5, transition: "left .6s cubic-bezier(.3,.7,.3,1), top .6s cubic-bezier(.3,.7,.3,1)", transform: `scale(${1 - pressed * 0.15})` }} aria-hidden>
          <path d="M2 2 L2 16 L6 12.5 L8.8 18 L11.2 17 L8.5 11.5 L13.5 11.5 Z" fill="#111" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

export function AccordSearch() {
  const [ref, t] = useClock(LOOP, 6);
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.6);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / W);
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return (
    <div ref={ref} role="img" aria-label="Autotrader search: pick Accord, the Accord filter drops in, the page moves on to Accord trims, and results narrow from 13 to 6">
      <DeviceFrame kind="desktop" crop>
        <div ref={box} style={{ position: "relative", width: "100%", aspectRatio: `${W} / ${H}`, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
            <Screen t={t} />
          </div>
        </div>
      </DeviceFrame>
    </div>
  );
}
