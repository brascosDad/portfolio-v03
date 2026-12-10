"use client";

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
const LOOP = 8.4;
const T = { remove: 0.9, parts: 1.6, gap: 0.55, count: 0.7, total: 3.6, card: 4.6, fadeOut: 7.8 };

const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const ease = (x: number) => 1 - (1 - x) ** 3;

export function RefundCard() {
  const [ref, t] = useClock(LOOP, 6.5);
  const fade = t < 0.3 ? span(t, 0, 0.3) : 1 - span(t, T.fadeOut, LOOP - 0.1);
  const gone = ease(span(t, T.remove, T.remove + 0.45));
  const back = PARTS.map((p, i) => p.amount * ease(span(t, T.parts + i * T.gap, T.parts + i * T.gap + T.count)));
  const refund = back.reduce((a, b) => a + b, 0);
  const trip = EACH * 3 - EACH * ease(span(t, T.total, T.total + 0.9));
  const box: React.CSSProperties = { background: C.card, borderRadius: 18, padding: 22, boxShadow: "0 1px 2px rgba(0,0,0,.06)" };
  return (
    <div
      ref={ref}
      role="img"
      aria-label={`Removing John Smith from the trip refunds ${money(EACH)}: fare, taxes and fees, and his Comfort+ seat. The trip total drops from ${money(EACH * 3)} to ${money(EACH * 2)}.`}
      style={{ ...box, width: 320, maxWidth: "100%", fontFamily: C.font, color: C.text, opacity: fade }}
    >
      <div style={{ fontSize: 14, fontWeight: 600, color: C.soft }}>DL00457 · ATL to JFK</div>
      {/* Who's on the booking. John leaves. */}
      <div style={{ marginTop: 12, display: "grid", gap: 6 }}>
        {PEOPLE.map(([name, seat], i) => {
          const leaving = i === 0;
          return (
            <div key={name} style={{ height: leaving ? 32 * (1 - gone) : 32, opacity: leaving ? 1 - gone : 1, overflow: "hidden", marginBottom: leaving ? -6 * gone : 0 }}>
              <div style={{ height: 32, borderRadius: 6, background: C.lavender, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 12px", fontSize: 14 }}>
                <span style={{ textDecoration: leaving && t >= T.remove - 0.3 ? "line-through" : "none" }}>{name}</span>
                <span style={{ color: C.soft }}>{seat}</span>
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
      <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${C.line}`, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <b style={{ fontSize: 15 }}>Refund</b>
        <b style={{ fontSize: 22, color: C.green, fontVariantNumeric: "tabular-nums" }}>{money(refund)}</b>
      </div>
      <div style={{ marginTop: 6, display: "flex", justifyContent: "space-between", fontSize: 14, color: C.soft }}>
        <span>Trip total, {t >= T.total ? "2 travelers" : "3 travelers"}</span>
        <span style={{ fontVariantNumeric: "tabular-nums" }}>{money(trip)}</span>
      </div>
      <div style={{ marginTop: 14, fontSize: 13, color: C.soft, opacity: span(t, T.card, T.card + 0.4) }}>
        To the card he paid with, in 5 to 7 days
      </div>
    </div>
  );
}

// The two close-ups side by side under the agent desktop
export function AkqaDetails({ miles }: { miles: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 30, alignItems: "center", justifyContent: "center" }}>
      {miles}
      <RefundCard />
    </div>
  );
}
