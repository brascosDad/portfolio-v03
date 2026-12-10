"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { span, useClock } from "../use-clock";
import { DeviceFrame } from "../device-frame";
import { useChoice } from "@/lib/use-choice";

// The Cardlytics validation tool, rebuilt from the recording so it stays sharp. The
// queue scrolls past, the first record gets picked, Review, and the likely matches come
// in beside it, each with a confidence score and its matching fields lit.
// Dark is the tool as it was. Light is the default here: the dark one read heavy on the page.
const DARK = {
  bg: "#161e2a", panel: "#252d39", col: "#333b45", cell: "#4a525c", text: "#e4e6ea", soft: "#9aa1ab", label: "#c9ccd2",
  pick: "#3d5272", pickCell: "#5b6f8c", button: "#3d5272", buttonText: "#c9ccd2", match: "#3a424c", lit: "#4d6a5a", litText: "#e4e6ea",
  field: "#2b333f", fieldEdge: "#3a424d", cellEdge: "transparent", cursor: "#ffffff", cursorEdge: "#111111",
};
const LIGHT = {
  bg: "#eef1f5", panel: "#ffffff", col: "#f4f6f9", cell: "#ffffff", text: "#1f2733", soft: "#5b6573", label: "#3a4350",
  pick: "#dce7f7", pickCell: "#ffffff", button: "#2f5aa8", buttonText: "#ffffff", match: "#f4f6f9", lit: "#cfeedd", litText: "#0f5132",
  field: "#ffffff", fieldEdge: "#c9d0da", cellEdge: "#e1e5eb", cursor: "#111111", cursorEdge: "#ffffff",
};
const Palette = createContext(LIGHT);
const FONT = "var(--font-montserrat), Montserrat, 'Helvetica Neue', sans-serif";
const W = 1424, H = 1026;
const FIELDS = ["Category", "Title", "Code", "City", "State", "ZIP", "Phone", "Country"];
// The one that gets picked is third, so you see it slide over to the left when it's reviewed
const PICK = 2;
const QUEUE = [
  ["Retail", "Macy’s", "83659839", "Ashleigh", "SD", "29856", "8893445657", "USA"],
  ["Retail", "Lowe’s", "8XX9Y7", "Katheville", "CA", "- -", "2013358524", "USA"],
  ["Hotel", "BestWest", "- -", "Lanham", "NH", "00000", "- -", "- -"],
  ["Hotel", "BestWest", "- -", "Chicago", "WA", "344", "- -", "USA"],
  ["Hotel", "BestWest", "- -", "Lanham", "NH", "00000", "- -", "- -"],
  ["Hotel", "Best Western", "- -", "Lanham", "NH", "00000", "- -", "USA"],
];
const MATCHES = [
  { score: "90%", v: ["Hotel", "Best Western", "83659839", "Lanham", "NH", "29856", "8893445657", "USA"] },
  { score: "80%", v: ["Hotel", "Best Western", "83659839", "Lanham", "CA", "- -", "2013358524", "USA"] },
  { score: "60%", v: ["Hotel", "BestWest", "- -", "Chicago", "WA", "344", "- -", "USA"] },
];
const COL = 218, GAP = 16, X0 = 262, TOP = 340, CELL0 = 445, STEP = 50;
const PAD = 16; // the matches panel: the same space left, right and below
const LOOP = 16;
const T = { scrollOut: 0.6, scrollBack: 2.6, pick: 4.4, review: 5.6, open: 5.9, fadeOut: 14.9 };

function Column({ title, sub, values, x, bg, cellBg, lit, style }: { title: string; sub?: string; values: string[]; x: number; bg: string; cellBg: string; lit?: boolean[]; style?: React.CSSProperties }) {
  const C = useContext(Palette);
  return (
    <div style={{ position: "absolute", left: x, top: TOP, width: COL, height: 565, background: bg, ...style }}>
      <div style={{ position: "absolute", left: 12, top: 18, fontSize: 17, color: C.soft }}>{title}</div>
      {sub && <div style={{ position: "absolute", left: 12, top: 42, fontSize: 17, fontWeight: 600, color: C.label }}>{sub}</div>}
      {values.map((v, i) => (
        <div key={i} style={{ position: "absolute", left: 8, right: 8, top: CELL0 - TOP + i * STEP - 20, height: 40, lineHeight: "40px", paddingLeft: 5, fontSize: 18, color: lit?.[i] ? C.litText : C.text, background: lit?.[i] ? C.lit : cellBg, boxShadow: `inset 0 0 0 1px ${C.cellEdge}`, borderRadius: 3, transition: "background .3s, color .3s" }}>{v}</div>
      ))}
    </div>
  );
}

function Screen({ t }: { t: number }) {
  const C = useContext(Palette);
  const scroll = (span(t, T.scrollOut, T.scrollOut + 1.1) - span(t, T.scrollBack, T.scrollBack + 1)) * (COL + GAP) * 2;
  const picked = t >= T.pick;
  const reviewing = t >= T.open;
  const out = span(t, T.open, T.open + 0.45); // the rest of the queue leaves
  // The picked record slides over to the left, then the matches slide in from the right
  const slide = 1 - (1 - span(t, T.open, T.open + 0.55)) ** 3;
  // Fades up from the blank navy at the start and back to it at the end, so a restart reads as one
  const fade = t < 0.35 ? span(t, 0, 0.35) : 1 - span(t, T.fadeOut, LOOP - 0.15);
  // The cursor
  const pickX = X0 + PICK * (COL + GAP);
  const at = t < T.pick - 0.6 ? { x: 1050, y: 620 } : t < T.review - 0.4 ? { x: pickX + 120, y: 760 } : t < T.open + 0.3 ? { x: pickX + 85, y: 951 } : { x: 690, y: 548 };
  const pressed = [T.pick, T.review].reduce((p, c) => Math.max(p, t >= c && t < c + 0.25 ? 1 - (t - c) / 0.25 : 0), 0);
  return (
    <div style={{ position: "absolute", inset: 0, background: C.bg, fontFamily: FONT, color: C.text, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, opacity: fade }}>
        {/* Top bar */}
        <div style={{ position: "absolute", left: 16, top: 10, width: 18, height: 18, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
          {[0, 1, 2, 3].map((k) => <i key={k} style={{ background: C.label }} />)}
        </div>
        <div style={{ position: "absolute", left: 262, top: 8, display: "flex", gap: 30, fontSize: 17 }}>
          <b>Validations</b><span style={{ color: C.soft }}>Approvals</span><span style={{ color: C.soft }}>History</span>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/cdlx/avatar.webp" alt="" style={{ position: "absolute", right: 18, top: 5, width: 28, height: 28, borderRadius: 4, objectFit: "cover" }} />
        <div style={{ position: "absolute", left: 262, top: 92, fontSize: 14, color: C.soft }}>
          Validations &nbsp;›&nbsp; Search &amp; Retrieve{reviewing && <span style={{ opacity: out }}> &nbsp;›&nbsp; Review</span>}
        </div>
        {/* Search stays put through Review */}
        <div style={{ position: "absolute", left: 252, top: 170, width: 944, height: 36, background: C.field, border: `1px solid ${C.fieldEdge}`, borderRadius: 3, fontSize: 15, color: C.soft, lineHeight: "36px", paddingLeft: 40 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" style={{ position: "absolute", left: 12, top: 9 }} aria-hidden><path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14" fill={C.soft} /></svg>
          Search for Category, Brand, or Key
        </div>
        {/* Row labels */}
        {FIELDS.map((f, i) => (
          <div key={f} style={{ position: "absolute", right: W - 245, top: CELL0 + i * STEP - 20, height: 40, lineHeight: "40px", fontSize: 17, color: C.label }}>{f}</div>
        ))}
        {/* The queue */}
        <div style={{ position: "absolute", left: X0 - 10, top: 270, width: 944, height: 645, background: C.panel, opacity: reviewing ? 0 : 1 }}>
          <div style={{ position: "absolute", left: 10, top: 14, fontSize: 21, fontWeight: 600 }}>Queue</div>
        </div>
        <div style={{ position: "absolute", left: X0, top: 0, width: 924, height: H, overflow: "hidden" }}>
          {QUEUE.map((v, i) => {
            const isPick = i === PICK && picked;
            const gone = i !== PICK ? out : 0;
            const x = i * (COL + GAP) - scroll;
            return (
              <Column
                key={i}
                title={String(i + 1)}
                values={v}
                x={i === PICK ? x * (1 - slide) : x + gone * 40}
                bg={isPick ? C.pick : C.col}
                cellBg={isPick ? C.pickCell : C.cell}
                style={{ opacity: 1 - gone, transition: "background .2s" }}
              />
            );
          })}
          {picked && !reviewing && (
            <div style={{ position: "absolute", left: PICK * (COL + GAP), top: 920, width: COL, height: 40, lineHeight: "40px", textAlign: "center", fontSize: 18, fontWeight: 700, background: C.button, borderRadius: 3, color: C.buttonText, opacity: span(t, T.pick, T.pick + 0.2) }}>Review</div>
          )}
        </div>
        {/* The matches */}
        {reviewing && (
          <div style={{ position: "absolute", left: X0 + COL + GAP, top: 270, width: 3 * (COL + GAP) - GAP + PAD * 2, height: 70 + 565 + PAD, background: C.panel, overflow: "hidden", opacity: span(t, T.open + 0.25, T.open + 0.55) }}>
            <div style={{ position: "absolute", left: PAD, top: 14, fontSize: 21, fontWeight: 600 }}>Matches</div>
            {MATCHES.map((m, k) => {
              const inAt = T.open + 0.5 + k * 0.16;
              const shown = 1 - (1 - span(t, inAt, inAt + 0.5)) ** 3;
              const lit = m.v.map((v, i) => v !== "- -" && v === QUEUE[PICK][i] && t > inAt + 0.7 + i * 0.06);
              return (
                <div key={k} style={{ position: "absolute", left: PAD + k * (COL + GAP), top: 0, opacity: span(t, inAt, inAt + 0.25), transform: `translateX(${(1 - shown) * 260}px)` }}>
                  <Column title={m.score} values={m.v} x={0} bg={C.match} cellBg={C.cell} lit={lit} style={{ top: 70 }} />
                </div>
              );
            })}
          </div>
        )}
        {/* Cursor */}
        <svg width="22" height="28" viewBox="0 0 16 20" style={{ position: "absolute", left: at.x, top: at.y, transition: "left .5s cubic-bezier(.3,.7,.3,1), top .5s cubic-bezier(.3,.7,.3,1)", transform: `scale(${1 - pressed * 0.15})` }} aria-hidden>
          <path d="M2 2 L2 16 L6 12.5 L8.8 18 L11.2 17 L8.5 11.5 L13.5 11.5 Z" fill={C.cursor} stroke={C.cursorEdge} strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

export function ValidationQueue() {
  const palette = useChoice("--cardlytics-theme", "light") === "dark" ? DARK : LIGHT;
  const [ref, t] = useClock(LOOP, 11);
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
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
    <div ref={ref} role="img" aria-label="The validation tool: scan the queue, pick a record, review its likely matches with confidence scores">
      <DeviceFrame kind="laptop">
        <div ref={box} style={{ position: "relative", width: "100%", aspectRatio: `${W} / ${H}`, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
            <Palette.Provider value={palette}><Screen t={t} /></Palette.Provider>
          </div>
        </div>
      </DeviceFrame>
    </div>
  );
}
