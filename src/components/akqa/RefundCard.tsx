"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { span, useClock } from "../use-clock";

// What John Smith gets back when he comes off the trip, worked out as he goes: his seat
// leaves the booking, each part of his fare comes back one at a time, and the trip's
// total counts down to what the other two still owe. The airline's own look, like the
// miles card beside it.
const C = { card: "#ffffff", line: "#e6e6ea", text: "#2b2b2b", soft: "#5c5c64", purple: "#4a3fa6", lavender: "#f1effb", green: "#1d7a4f", font: "var(--font-inter), 'Helvetica Neue', sans-serif" };

const PEOPLE = [["John Smith", "24A"], ["Stefanie Smith", "24B"], ["Sophie Smith", "24C"]];
const PARTS = [
  { name: "Fare", amount: 412 },
  { name: "Taxes and fees", amount: 58.6 },
  { name: "Comfort+ seat", amount: 45 },
];
const EACH = PARTS.reduce((a, p) => a + p.amount, 0); // 515.60
const LOOP = 10.4;
const T = { remove: 0.9, parts: 1.6, gap: 0.55, count: 0.7, total: 3.6, landed: 4.5, sheet: 5.3, fadeOut: 9.8 };

const MIN_H = 430;
const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const ease = (x: number) => 1 - (1 - x) ** 3;

export function RefundCard() {
  const [ref, t] = useClock(LOOP, 7.5);
  // The sheet comes up to the line over the refund
  const line = useRef<HTMLDivElement>(null);
  const [lineTop, setLineTop] = useState<number | null>(null);
  // And the card is tall enough for everything the sheet says, however narrow it gets
  const note = useRef<HTMLDivElement>(null);
  const [tall, setTall] = useState(MIN_H);
  useLayoutEffect(() => {
    const el = line.current;
    if (!el) return;
    const measure = () => {
      setLineTop(el.offsetTop);
      setTall(Math.max(MIN_H, el.offsetTop + (note.current?.offsetHeight ?? 0)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el.parentElement!);
    if (note.current) ro.observe(note.current);
    return () => ro.disconnect();
  }, []);
  const fade = t < 0.3 ? span(t, 0, 0.3) : 1 - span(t, T.fadeOut, LOOP - 0.1);
  const gone = ease(span(t, T.remove, T.remove + 0.45));
  const back = PARTS.map((p, i) => p.amount * ease(span(t, T.parts + i * T.gap, T.parts + i * T.gap + T.count)));
  const refund = back.reduce((a, b) => a + b, 0);
  const trip = EACH * 3 - EACH * ease(span(t, T.total, T.total + 0.9));
  const box: React.CSSProperties = { background: C.card, borderRadius: 18, padding: 22, boxShadow: "0 1px 2px rgba(0,0,0,.06)" };
  // When it's all counted, the refund lands: a small drop and settle
  const l = span(t, T.landed, T.landed + 0.45);
  const land = l > 0 && l < 1 ? Math.sin(l * Math.PI) * (1 - l) * 1.6 : 0;
  // Then a sheet rises inside the card: where the money went
  const sheet = 1 - (1 - span(t, T.sheet, T.sheet + 0.5)) ** 3;
  return (
    <div
      ref={ref}
      role="img"
      aria-label={`Removing John Smith from the trip refunds ${money(EACH)}: fare, taxes and fees, and his Comfort+ seat, to the Mastercard ending in 1234. The trip total drops from ${money(EACH * 3)} to ${money(EACH * 2)}.`}
      style={{ ...box, position: "relative", overflow: "hidden", width: 320, maxWidth: "100%", minHeight: tall, boxSizing: "border-box", fontFamily: C.font, color: C.text, opacity: fade }}
    >
      <div style={{ fontSize: 14, fontWeight: 600, color: C.soft }}>DL00457 · ATL to JFK</div>
      {/* Who's on the booking. John leaves. */}
      <div style={{ marginTop: 12, display: "grid", gap: 6 }}>
        {PEOPLE.map(([name, seat], i) => {
          const leaving = i === 0;
          return (
            <div key={name} style={{ height: 32, opacity: leaving ? 1 - gone * 0.65 : 1, transform: leaving ? `translateX(${gone * 8}px)` : "none" }}>
              <div style={{ height: 32, borderRadius: 6, background: leaving && gone > 0.5 ? "#f4f4f6" : C.lavender, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 12px", fontSize: 14, transition: "background .3s" }}>
                <span style={{ textDecoration: leaving && t >= T.remove - 0.3 ? "line-through" : "none" }}>{name}</span>
                <span style={{ color: C.soft }}>{leaving && gone > 0.5 ? "Removed" : seat}</span>
              </div>
            </div>
          );
        })}
      </div>
      {/* His refund, part by part */}
      <div style={{ marginTop: 18, fontSize: 13, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: C.soft }}>Back to John</div>
      <div style={{ marginTop: 8, display: "grid", gap: 6, fontSize: 15 }}>
        {PARTS.map((p, i) => {
          const on = span(t, T.parts + i * T.gap - 0.15, T.parts + i * T.gap + 0.15);
          return (
            <div key={p.name} style={{ display: "flex", justifyContent: "space-between", opacity: on, transform: `translateY(${(1 - on) * 6}px)` }}>
              <span>{p.name}</span>
              <span style={{ fontVariantNumeric: "tabular-nums" }}>{money(back[i])}</span>
            </div>
          );
        })}
      </div>
      <div ref={line} style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${C.line}`, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <b style={{ fontSize: 15 }}>Refund</b>
        <b style={{ fontSize: 22, color: C.green, fontVariantNumeric: "tabular-nums", display: "inline-block", transform: `translateY(${land * 5}px) scale(${1 + land * 0.06})`, transformOrigin: "100% 100%" }}>{money(refund)}</b>
      </div>
      <div style={{ marginTop: 6, display: "flex", justifyContent: "space-between", fontSize: 14, color: C.soft }}>
        <span>Trip total, {t >= T.total ? "2 travelers" : "3 travelers"}</span>
        <span style={{ fontVariantNumeric: "tabular-nums" }}>{money(trip)}</span>
      </div>
      {/* The sheet: where it went. It covers everything under the line, the whole
          money part, so it reads as the answer rather than a toast. */}
      <div style={{ position: "absolute", left: 0, right: 0, top: lineTop ?? undefined, bottom: 0, background: "#f6f5fd", borderTop: `1px solid ${C.line}`, borderRadius: "16px 16px 0 0", transform: `translateY(${(1 - sheet) * 110}%)` }}>
       <div ref={note} style={{ padding: "18px 20px 22px", display: "flex", gap: 12, alignItems: "flex-start" }}>
        <span style={{ flexShrink: 0, width: 28, height: 28, borderRadius: 14, background: C.green, display: "grid", placeItems: "center" }}>
          <svg width="14" height="14" viewBox="0 0 12 12" aria-hidden><path d="m2.5 6.2 2.3 2.3 4.7-5" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" /></svg>
        </span>
        <span style={{ fontSize: 14, lineHeight: 1.45 }}>
          {/* The rep reads this back to the customer on the call */}
          <b style={{ display: "block", fontSize: 15 }}>{money(EACH)} refunded to <span style={{ whiteSpace: "nowrap" }}>Mastercard •••• 1234</span></b>
          <span style={{ display: "block", marginTop: 8, color: C.soft }}>Customer should check their statement in 5–7 days</span>
        </span>
       </div>
      </div>
    </div>
  );
}
