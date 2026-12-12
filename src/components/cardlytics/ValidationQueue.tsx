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
// Review keeps the queue's panel: record 3 plus its three matches are four columns, the
// same as the queue, so the search, the panel and both views share one width
const PANEL_X = X0 - 10, PANEL_W = 944;
// In "both", the cursor flips the light/dark switch in the top bar early in the second
// review (to dark) and the third (back to light), so the change has a visible cause
const TOGGLE = { x: 1300, y: 8, w: 52, h: 26, at: 0.95 };
const KEY_Y = 46; // the match key, under the column's title

// The match key: the record as the bank sends it, every field strung together. The data
// scientists asked to see it. It splits apart into the fields below.
const ABBR: Record<string, string> = { Hotel: "HTL", Retail: "RTL" };
const keyOf = (v: string[]) => v.map((x, i) => (x === "- -" ? "-" : i === 0 ? ABBR[x] ?? x.toUpperCase() : x.toUpperCase().replace(/[’' ]/g, ""))).join("|");

// One review, start to finish. Three run back to back, each settling on a different
// match, so you see the reviewer's call is theirs to make.
const RUN = 17;
const LOOP = RUN * 3;
const CHOICE = [0, 1, 2];
const T = {
  split: 0.4, scrollOut: 2.0, scrollBack: 3.5, pick: 5.0, review: 6.0, open: 6.3,
  hover: 8.6, look: 0.7, choose: 10.9, submit: 12.0, merge: 12.15, joined: 13.05, drop: 13.5, back: 14.15, fadeOut: 16.4,
};
const ease = (x: number) => 1 - (1 - x) ** 3;
// Starts gently and lands gently, so nothing jumps when it sets off
const smooth = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
// Two colors partway to each other
const blend = (a: string, b: string, k: number) => {
  const n = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [n(a), n(b)];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(", ")})`;
};
const matchX = (k: number) => X0 + (k + 1) * (COL + GAP);

function Column({ title, sub, values, x, bg, cellBg, lit, style, keyText, split, ring }: { title: string; sub?: string; values: string[]; x: number; bg: string; cellBg: string; lit?: boolean[]; style?: React.CSSProperties; keyText?: string; split?: (i: number) => number; ring?: string }) {
  const C = useContext(Palette);
  return (
    <div style={{ position: "absolute", left: x, top: TOP, width: COL, height: 565, background: bg, boxShadow: ring ? `inset 0 0 0 3px ${ring}` : "none", transition: "box-shadow .2s", ...style }}>
      <div style={{ position: "absolute", left: 12, top: 18, fontSize: 17, color: C.soft }}>{title}</div>
      {sub && <div style={{ position: "absolute", left: 12, top: 42, fontSize: 17, fontWeight: 600, color: C.label }}>{sub}</div>}
      {keyText && <div style={{ position: "absolute", left: 12, right: 12, top: KEY_Y, fontFamily: "var(--font-mono), ui-monospace, monospace", fontSize: 11, color: C.soft, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{keyText}</div>}
      {values.map((v, i) => {
        const top = CELL0 - TOP + i * STEP - 20;
        const k = split ? split(i) : 1;
        return (
          <div key={i} style={{ position: "absolute", left: 8, right: 8, top, height: 40, lineHeight: "40px", paddingLeft: 5, fontSize: 18, color: lit?.[i] ? C.litText : C.text, background: lit?.[i] ? C.lit : cellBg, boxShadow: `inset 0 0 0 1px ${C.cellEdge}`, borderRadius: 3, transition: "background .3s, color .3s", opacity: k, transform: k < 1 ? `translateY(${(1 - k) * (KEY_Y - top)}px)` : "none" }}>{v}</div>
        );
      })}
    </div>
  );
}

function Screen({ t, keyMode, theme }: { t: number; keyMode: string; theme: string }) {
  // Light, dark, or the middle review in dark: the same tool in a second design system
  const run = Math.floor(t / RUN) % 3;
  const r = t % RUN;
  const flips = theme === "both" && run > 0;
  const dark = theme === "dark" || (theme === "both" && (run === 1 ? r >= TOGGLE.at : run === 2 && r < TOGGLE.at));
  const C = dark ? DARK : LIGHT;
  const choice = CHOICE[run];
  const scroll = (span(r, T.scrollOut, T.scrollOut + 1.1) - span(r, T.scrollBack, T.scrollBack + 1)) * (COL + GAP) * 2;
  const picked = r >= T.pick && r < T.back;
  const reviewing = r >= T.open && r < T.back;
  const backAgain = r >= T.back;
  const out = span(r, T.open, T.open + 0.45);
  const slide = ease(span(r, T.open, T.open + 0.55));
  // The chosen match glides over onto record 3 in one smooth move, and their colors run
  // together as they meet
  const glide = smooth(span(r, T.merge, T.joined));
  const flyX = matchX(choice) + (X0 - matchX(choice)) * glide;
  const joined = r >= T.joined;
  const mixing = span(r, T.merge + 0.45, T.joined);
  // Then the pair goes down, off the bottom: sent on for approval
  const down = span(r, T.drop, T.back) ** 2;
  const sent = r >= T.back;
  // and the queue comes back in from the right, a card at a time
  const cardIn = (j: number) => ease(span(r, T.back + 0.1 + j * 0.08, T.back + 0.7 + j * 0.08));
  const fade = r < 0.35 ? span(r, 0, 0.35) : 1 - span(r, T.fadeOut, RUN - 0.1);
  const returns = span(r, T.back, T.back + 0.4);
  const showKey = keyMode !== "off";
  const split = keyMode === "split" ? (i: number) => ease(span(r, T.split + i * 0.12, T.split + i * 0.12 + 0.5)) : undefined;
  // Which match the cursor is looking at, then the one it picks
  const looking = r >= T.hover && r < T.choose ? Math.min(2, Math.floor((r - T.hover) / T.look)) : -1;
  const chosen = r >= T.choose && r < T.back;
  const pickX = X0 + PICK * (COL + GAP);
  const at =
    flips && r > 0.2 && r < TOGGLE.at + 0.35 ? { x: TOGGLE.x + (dark ? 10 : 38), y: TOGGLE.y + 12 } :
    r < T.pick - 0.6 ? { x: 1050, y: 620 } :
    r < T.review - 0.4 ? { x: pickX + 120, y: 760 } :
    r < T.open + 0.3 ? { x: pickX + 85, y: 951 } :
    r < T.hover - 0.3 ? { x: 690, y: 548 } :
    looking >= 0 ? { x: matchX(looking) + 120, y: 560 } :
    r < T.submit - 0.5 ? { x: matchX(choice) + 120, y: 560 } :
    r < T.merge + 0.2 ? { x: matchX(1) + 100, y: 955 } : { x: 1150, y: 1060 };
  const pressed = [T.pick, T.review, T.choose, T.submit, ...(flips ? [TOGGLE.at] : [])].reduce((p, c) => Math.max(p, r >= c && r < c + 0.25 ? 1 - (r - c) / 0.25 : 0), 0);
  const m = MATCHES[choice];
  const litFor = (v: string[], from: number) => v.map((x, i) => x !== "- -" && x === QUEUE[PICK][i] && r > from + i * 0.06);
  return (
    <div style={{ position: "absolute", inset: 0, background: C.bg, transition: "background .6s", fontFamily: FONT, color: C.text, overflow: "hidden" }}>
      <Palette.Provider value={C}>
      <div style={{ position: "absolute", inset: 0, opacity: fade }}>
        {/* Top bar */}
        <div style={{ position: "absolute", left: 16, top: 10, width: 18, height: 18, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
          {[0, 1, 2, 3].map((k) => <i key={k} style={{ background: C.label }} />)}
        </div>
        <div style={{ position: "absolute", left: 262, top: 8, display: "flex", gap: 30, fontSize: 17 }}>
          <b>Validations</b><span style={{ color: C.soft }}>Approvals</span><span style={{ color: C.soft }}>History</span>
        </div>
        {/* Light/dark switch: a sun on the light side, a moon on the dark */}
        <div aria-hidden style={{ position: "absolute", left: TOGGLE.x, top: TOGGLE.y, width: TOGGLE.w, height: TOGGLE.h, borderRadius: TOGGLE.h / 2, background: C.field, boxShadow: `inset 0 0 0 1px ${C.fieldEdge}`, transition: "background .3s" }}>
          <svg width="12" height="12" viewBox="0 0 24 24" style={{ position: "absolute", left: 8, top: 7 }}><circle cx="12" cy="12" r="5" fill={C.soft} /><g stroke={C.soft} strokeWidth="2.4" strokeLinecap="round">{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <line key={a} x1="12" y1="2" x2="12" y2="4.5" transform={`rotate(${a} 12 12)`} />)}</g></svg>
          <svg width="12" height="12" viewBox="0 0 24 24" style={{ position: "absolute", right: 8, top: 7 }}><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" fill={C.soft} /></svg>
          <i style={{ position: "absolute", top: 3, left: dark ? TOGGLE.w - 23 : 3, width: 20, height: 20, borderRadius: 10, background: C.button, transition: "left .25s cubic-bezier(.3,.7,.3,1)" }} />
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
        {/* Submitted */}
        <div style={{ position: "absolute", left: 700, top: 226, transform: "translateX(-50%)", padding: "8px 16px", borderRadius: 4, background: C.lit, color: C.litText, fontSize: 15, fontWeight: 600, whiteSpace: "nowrap", opacity: span(r, T.back + 0.3, T.back + 0.6) * (1 - span(r, T.fadeOut - 0.6, T.fadeOut)) }}>
          Submitted for approval: record 3 matches the {m.score}
        </div>
        {/* Row labels */}
        {FIELDS.map((f, i) => (
          <div key={f} style={{ position: "absolute", right: W - 245, top: CELL0 + i * STEP - 20, height: 40, lineHeight: "40px", fontSize: 17, color: C.label }}>{f}</div>
        ))}
        {/* The queue */}
        <div style={{ position: "absolute", left: PANEL_X, top: 270, width: PANEL_W, height: 645, background: C.panel, transition: "background .6s" }}>
          <div style={{ position: "absolute", left: 10, top: 14, fontSize: 21, fontWeight: 600, opacity: reviewing ? 1 - out : backAgain ? returns : 1 }}>Queue</div>
          <div style={{ position: "absolute", left: 10, top: 14, fontSize: 21, fontWeight: 600, opacity: reviewing ? out * (1 - span(r, T.drop, T.drop + 0.4)) : 0 }}>Review</div>
        </div>
        <div style={{ position: "absolute", left: X0, top: 0, width: 924, height: H, overflow: "hidden" }}>
          {QUEUE.map((v, i) => {
            const isPick = i === PICK;
            if (isPick && backAgain) return null; // it's been reviewed
            const slot = i - (i > PICK ? 1 : 0);
            const x = backAgain ? slot * (COL + GAP) + (1 - cardIn(slot)) * 360 : i * (COL + GAP) - scroll;
            const gone = !isPick ? (backAgain ? 1 - cardIn(slot) : out) : 0;
            return (
              <Column
                key={i}
                title={String(i + 1)}
                values={v}
                keyText={showKey ? keyOf(v) : undefined}
                split={backAgain ? undefined : split}
                x={isPick ? x * (1 - slide) : x + (backAgain ? 0 : gone * 40)}
                bg={isPick && picked ? blend(C.pick, C.match, mixing * 0.5) : C.col}
                cellBg={isPick && picked ? blend(C.pickCell, C.cell, mixing * 0.5) : C.cell}
                style={{ opacity: isPick ? (joined ? 0 : 1) : 1 - gone, transition: "background .2s" }}
              />
            );
          })}
          {picked && !reviewing && (
            <div style={{ position: "absolute", left: PICK * (COL + GAP), top: 920, width: COL, height: 40, lineHeight: "40px", textAlign: "center", fontSize: 18, fontWeight: 700, background: C.button, borderRadius: 3, color: C.buttonText, opacity: span(r, T.pick, T.pick + 0.2) }}>Review</div>
          )}
        </div>
        {/* The matches */}
        {reviewing && (
          <div style={{ position: "absolute", left: PANEL_X, top: 270, width: PANEL_W, height: 645, overflow: "hidden", opacity: span(r, T.open + 0.25, T.open + 0.55) * (1 - span(r, T.drop, T.drop + 0.4)) }}>
            {/* Record 3 on the left, a rule, then its matches */}
            <i style={{ position: "absolute", left: 10 + COL + GAP / 2, top: 62, width: 1, height: 565, background: C.fieldEdge }} />
            <div style={{ position: "absolute", left: 10 + COL + GAP + 12, top: 20, fontSize: 14, fontWeight: 600, color: C.soft, letterSpacing: "0.06em", textTransform: "uppercase" }}>Matches</div>
            {MATCHES.map((mm, k) => {
              if (k === choice && r >= T.merge) return null; // it's on its way to record 3
              const inAt = T.open + 0.5 + k * 0.16;
              const shown = ease(span(r, inAt, inAt + 0.5));
              const isChosen = chosen && k === choice;
              return (
                <div key={k} style={{ position: "absolute", left: 10 + (k + 1) * (COL + GAP), top: 0, opacity: span(r, inAt, inAt + 0.25) * (r >= T.merge ? 1 - smooth(span(r, T.merge, T.joined)) * 0.6 : 1), transform: `translateX(${(1 - shown) * 260}px)` }}>
                  <Column title={isChosen ? `✓ ${mm.score}` : mm.score} values={mm.v} keyText={showKey ? keyOf(mm.v) : undefined} x={0} bg={C.match} cellBg={C.cell} lit={litFor(mm.v, inAt + 0.7)} ring={isChosen ? C.button : looking === k ? C.fieldEdge : undefined} style={{ top: 70 }} />
                </div>
              );
            })}
          </div>
        )}
        {/* Submit, once one's chosen */}
        {chosen && r < T.merge + 0.5 && (
          <div style={{ position: "absolute", left: matchX(0), top: 935, width: 3 * (COL + GAP) - GAP, height: 40, lineHeight: "40px", textAlign: "center", fontSize: 18, fontWeight: 700, background: C.button, borderRadius: 3, color: C.buttonText, opacity: span(r, T.choose + 0.1, T.choose + 0.35) * (1 - span(r, T.merge, T.merge + 0.5)) }}>
            Submit for approval
          </div>
        )}
        {/* The chosen match glides over onto record 3, their colors run together until
            they're one record, and then it's sent: down and away */}
        {r >= T.merge && !sent && (
          <Column
            title={joined ? `3 = ${m.score}` : `✓ ${m.score}`}
            ring={r < T.merge + 0.3 ? C.button : undefined}
            values={m.v}
            keyText={showKey ? keyOf(m.v) : undefined}
            x={flyX}
            bg={blend(C.match, C.pick, mixing * 0.5)}
            cellBg={blend(C.cell, C.pickCell, mixing * 0.5)}
            lit={litFor(m.v, 0)}
            style={{ zIndex: 3, transform: `translateY(${down * (H - TOP + 40)}px)` }}
          />
        )}
        {/* Cursor */}
        <svg width="22" height="28" viewBox="0 0 16 20" style={{ position: "absolute", left: at.x, top: at.y, zIndex: 5, transition: "left .5s cubic-bezier(.3,.7,.3,1), top .5s cubic-bezier(.3,.7,.3,1)", transform: `scale(${1 - pressed * 0.15})` }} aria-hidden>
          <path d="M2 2 L2 16 L6 12.5 L8.8 18 L11.2 17 L8.5 11.5 L13.5 11.5 Z" fill={C.cursor} stroke={C.cursorEdge} strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      </div>
      </Palette.Provider>
    </div>
  );
}

export function ValidationQueue() {
  const theme = useChoice("--cardlytics-theme", "both");
  const keyMode = useChoice("--cardlytics-key", "key");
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
    <div ref={ref} role="img" aria-label="The validation tool: each record's match key splits into its fields; pick a record, review its likely matches with confidence scores, choose one and submit it for approval, then back to the queue">
      <DeviceFrame kind="laptop">
        <div ref={box} style={{ position: "relative", width: "100%", aspectRatio: `${W} / ${H}`, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
            <Screen t={t} keyMode={keyMode} theme={theme} />
          </div>
        </div>
      </DeviceFrame>
    </div>
  );
}
