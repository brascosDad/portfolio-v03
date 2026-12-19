"use client";

import { useEffect, useRef, useState } from "react";

// The two ways a hiring pro could see a candidate's experience, in the app's own look:
// one number for the whole person, or years for each trade. Made-up people; the
// decision was real. Drawn at 390 by 780 for <PhoneFrame>.
const C = {
  ink: "#222222", soft: "#5f5f5f", line: "#e6e6e6", navy: "#1a3a6e", sky: "#eef3fb", track: "#e9edf3", page: "#f6f7f9",
  font: "var(--font-roboto), Roboto, 'Helvetica Neue', sans-serif",
};

export const PEOPLE = [
  { id: "sam", name: "Sam", initials: "SK", trades: [{ name: "Electrical", years: 9, label: "9 yrs" }, { name: "Painting", years: 1, label: "1 yr" }] },
  { id: "alex", name: "Alex", initials: "AM", trades: [{ name: "Electrical", years: 0.5, label: "6 mo" }, { name: "Painting", years: 9.5, label: "9½ yrs" }] },
];

function Status() {
  return (
    <div style={{ height: 47, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "4px 30px 0 34px", fontSize: 16, fontWeight: 600, color: C.ink }}>
      9:41
      <svg width="66" height="12" viewBox="0 0 66 12" fill={C.ink} aria-hidden><rect x="0" y="7" width="3" height="5" rx="1" /><rect x="5" y="5" width="3" height="7" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="1" width="3" height="11" rx="1" /><rect x="44.5" y="1.5" width="19" height="9" rx="2.5" fill="none" stroke={C.ink} /><rect x="46.5" y="3.5" width="14" height="5" rx="1" /></svg>
    </div>
  );
}

function Card({ person, perTrade, lit, onTap }: { person: (typeof PEOPLE)[number]; perTrade: boolean; lit: boolean; onTap: () => void }) {
  return (
    <div
      onClick={onTap}
      style={{ background: "#fff", borderRadius: 12, padding: 18, border: `1.5px solid ${lit ? C.navy : C.line}`, boxShadow: lit ? `0 0 0 4px ${C.sky}` : "none", transition: "border-color .25s, box-shadow .25s", cursor: "pointer" }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ width: 44, height: 44, borderRadius: 22, background: C.navy, color: "#fff", display: "grid", placeItems: "center", fontSize: 15, fontWeight: 700 }}>{person.initials}</span>
        <span>
          <span style={{ display: "block", fontSize: 18, fontWeight: 700, color: C.ink }}>{person.name}</span>
          <span style={{ display: "block", fontSize: 14, color: C.soft }}>Electrical, painting · Marietta, GA</span>
        </span>
      </div>
      {perTrade ? (
        <div style={{ marginTop: 16, display: "grid", gap: 12 }}>
          {person.trades.map((t) => (
            <div key={t.name}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: C.ink }}>
                <span style={{ fontWeight: t.name === "Electrical" ? 700 : 400 }}>{t.name}</span>
                <span style={{ fontWeight: 700 }}>{t.label}</span>
              </div>
              <div style={{ marginTop: 6, height: 8, borderRadius: 4, background: C.track, overflow: "hidden" }}>
                <div style={{ width: `${(t.years / 10) * 100}%`, minWidth: 6, height: "100%", borderRadius: 4, background: t.name === "Electrical" ? C.navy : "#8a9bb8" }} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ marginTop: 16, display: "inline-flex", alignItems: "baseline", gap: 6, padding: "8px 12px", borderRadius: 8, background: C.sky, color: C.navy }}>
          <b style={{ fontSize: 22 }}>10</b><span style={{ fontSize: 14, fontWeight: 600 }}>years of experience</span>
        </div>
      )}
      <div style={{ marginTop: 16, height: 42, borderRadius: 21, border: `1.5px solid ${C.navy}`, color: lit ? "#fff" : C.navy, background: lit ? C.navy : "#fff", display: "grid", placeItems: "center", fontSize: 15, fontWeight: 700, transition: "background .25s, color .25s" }}>
        Call {person.name}
      </div>
    </div>
  );
}

// When nobody's touching it, it looks from one candidate to the other on its own
export function ConceptScreen({ perTrade }: { perTrade: boolean }) {
  const [lit, setLit] = useState(0);
  const [touched, setTouched] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.4 });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const since = Date.now() - touched;
    const timer = setTimeout(() => setLit((n) => 1 - n), touched && since < 8000 ? 8000 - since : 2400 + (perTrade ? 500 : 0));
    return () => clearTimeout(timer);
  }, [lit, seen, touched, perTrade]);

  return (
    <div ref={box} style={{ position: "absolute", inset: 0, background: C.page, fontFamily: C.font, color: C.ink }}>
      <div style={{ background: "#fff" }}>
        <Status />
        <div style={{ height: 52, display: "flex", alignItems: "center", gap: 12, padding: "0 18px", borderBottom: `1px solid ${C.line}` }}>
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden><path d="M15 5 8 12l7 7" stroke={C.ink} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span style={{ fontSize: 18, fontWeight: 700 }}>Electricians near you</span>
        </div>
      </div>
      <div style={{ padding: "16px 18px 0", fontSize: 14, color: C.soft }}>2 pros match · within 25 miles</div>
      <div style={{ padding: "12px 18px", display: "grid", gap: 14 }}>
        {PEOPLE.map((p, i) => (
          <Card key={p.id} person={p} perTrade={perTrade} lit={lit === i} onTap={() => { setTouched(Date.now()); setLit(i); }} />
        ))}
      </div>
    </div>
  );
}
