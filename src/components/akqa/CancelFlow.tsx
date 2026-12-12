"use client";

import { useEffect, useRef, useState } from "react";
import { span, useClock } from "../use-clock";
import { DeviceFrame } from "../device-frame";

// The airline agent's desktop from the AKQA work, rebuilt from the recording so it stays
// sharp. The call comes in as a transcript; the agent removes one passenger, settles the
// unaccompanied minor left behind, confirms, and can still undo.
const C = {
  page: "#f3f3f5", side: "#f3f3f5", center: "#ffffff", line: "#dcdce2", text: "#2b2b2b", soft: "#595960", faint: "#6e6e76", // both pass WCAG AA on their backgrounds (6.3:1, 5.1:1)
  purple: "#4a3fa6", lavender: "#f1effb", gold: "#8b5a1f", bar: "#b8793a", rolled: "#9b9b9b", toast: "#24243a",
  font: "var(--font-inter), 'Helvetica Neue', sans-serif",
};
const W = 1440, H = 900;
const LOOP = 15;
const SAYS: [number, boolean, string][] = [
  [0.3, false, "Hello, my name is Angela and I will be assisting you today. I understand that you would like to cancel a passenger from a flight. Is that correct?"],
  [1.7, true, "Yes, I would like to cancel my upcoming flight to New York. I can no longer go."],
  [3.0, false, "Sure, I can help you with that. Do you have the flight number or departure date and time?"],
  [4.3, true, "Yes, I think it is on October 13."],
  [5.3, false, "OK, let me see what I can do."],
];
const T = { hover: 6.4, trash: 7.2, radio: 8.4, confirm: 9.8, gone: 10.0, fadeOut: 14.2 };

// Material Design icons (filled, 24px grid)
function Icon({ d, size = 20, color = C.purple }: { d: string; size?: number; color?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden><path d={d} /></svg>;
}
const MI = {
  edit: "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z",
  delete: "M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z",
  search: "M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
  info: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z",
  account: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2a7.2 7.2 0 0 1-6-3.22c.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08a7.2 7.2 0 0 1-6 3.22z",
  phone: "M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z",
  merge: "M17 20.41L18.41 19 15 15.59 13.59 17 17 20.41zM7.5 8H11v5.59L5.59 19 7 20.41l6-6V8h3.5L12 3.5 7.5 8z",
  split: "M14 4l2.29 2.29-2.88 2.88 1.42 1.42 2.88-2.88L20 10V4zm-4 0H4v6l2.29-2.29 4.71 4.7V20h2v-8.41l-5.29-5.3z",
  dialpad: "M12 19c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zM6 1c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm12-8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm-6 8c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm6 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0-6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-6 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0-6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z",
  more: "M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z",
  less: "M12 8l-6 6 1.41 1.41L12 10.83l4.59 4.58L18 14z",
  history: "M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.95 8.95 0 0 0 13 21a9 9 0 0 0 0-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z",
  star: "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
  offer: "M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z",
  people: "M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z",
  list: "M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z",
  work: "M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z",
  lounge: "M21 10c-1.1 0-2 .9-2 2v3H5v-3c0-1.1-.9-2-2-2s-2 .9-2 2v5c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2v-5c0-1.1-.9-2-2-2zm-3-5H6c-1.1 0-2 .9-2 2v2.15c1.16.41 2 1.51 2 2.82V14h12v-2.03c0-1.3.84-2.4 2-2.82V7c0-1.1-.9-2-2-2z",
  card: "M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z",
  gift: "M20 6h-2.18c.11-.31.18-.65.18-1 0-1.66-1.34-3-3-3-1.05 0-1.96.54-2.5 1.35l-.5.67-.5-.68C10.96 2.54 10.05 2 9 2 7.34 2 6 3.34 6 5c0 .35.07.69.18 1H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-5-2c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zM9 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm11 15H4v-2h16v2zm0-5H4V8h5.08L7 10.83 8.62 12 11 8.76l1-1.36 1 1.36L15.38 12 17 10.83 14.92 8H20v6z",
  alert: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z",
};
const PENCIL = MI.edit;
const TRASH = MI.delete;

function Screen({ t }: { t: number }) {
  const fade = t < 0.3 ? span(t, 0, 0.3) : 1 - span(t, T.fadeOut, LOOP - 0.1);
  const hover = t >= T.hover;
  const open = span(t, T.trash, T.trash + 0.4) * (1 - span(t, T.confirm + 0.05, T.confirm + 0.35));
  const chosen = t >= T.radio;
  const gone = span(t, T.gone, T.gone + 0.45);
  const toast = span(t, T.gone + 0.2, T.gone + 0.6);
  const at = t < T.hover - 0.5 ? { x: 1100, y: 320 } : t < T.radio - 0.4 ? { x: 932, y: 468 } : t < T.confirm - 0.5 ? { x: 472, y: 616 } : t < T.gone + 0.6 ? { x: 955, y: 764 } : { x: 880, y: 836 };
  const pressed = [T.trash, T.radio, T.confirm].reduce((p, c) => Math.max(p, t >= c && t < c + 0.25 ? 1 - (t - c) / 0.25 : 0), 0);
  const panelH = 336 * open;
  const row = (name: string, seat: string, k: number, live = false) => (
    <div key={name} style={{ position: "relative", height: 40, marginTop: k ? 8 : 0, borderRadius: 6, background: C.lavender, display: "flex", alignItems: "center", padding: "0 16px", fontSize: 16 }}>
      <span style={{ flex: 1 }}>{name}</span>
      <span style={{ width: 120 }}>{seat}</span>
      <span style={{ width: 92, textAlign: "right", display: "flex", justifyContent: "flex-end", gap: 12 }}>
        {live && hover ? <><Icon d={PENCIL} /><span style={{ outline: t >= T.trash ? `2px solid ${C.purple}` : "none", borderRadius: 3, display: "inline-flex" }}><Icon d={TRASH} /></span></> : "Comfort+"}
      </span>
    </div>
  );
  return (
    <div style={{ position: "absolute", inset: 0, background: C.page, fontFamily: C.font, color: C.text, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, opacity: fade }}>
        {/* Top bar */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 72, borderBottom: `1px solid ${C.line}`, display: "flex", alignItems: "center", padding: "0 32px" }}>
          <span style={{ width: 40, height: 20, borderRadius: 10, background: "#c9c3f0", position: "relative" }}><i style={{ position: "absolute", right: 2, top: 2, width: 16, height: 16, borderRadius: 8, background: C.purple }} /></span>
          <span style={{ marginLeft: 10, fontSize: 15, color: C.soft }}>Online</span>
          <span style={{ flex: 1 }} />
          {[MI.merge, MI.split, MI.dialpad].map((d, k) => (
            <span key={k} style={{ width: 42, height: 42, borderRadius: 21, border: `1px solid ${C.line}`, background: C.center, display: "grid", placeItems: "center", marginLeft: 16 }}><Icon d={d} size={20} color={k === 2 ? C.purple : C.text} /></span>
          ))}
          <span style={{ marginLeft: 16, width: 42, height: 42, borderRadius: 21, background: C.purple, display: "grid", placeItems: "center" }}><Icon d={MI.phone} size={20} color="#fff" /></span>
          <b style={{ marginLeft: 10, fontSize: 16 }}>DL0089DF</b>
          <span style={{ flex: 1 }} />
          {[MI.search, MI.info, MI.account].map((d, k) => <span key={k} style={{ marginLeft: 22, display: "flex" }}><Icon d={d} size={24} color={C.soft} /></span>)}
        </div>
        {/* The member */}
        <div style={{ position: "absolute", left: 0, top: 73, width: 400, bottom: 0, background: C.side, padding: "63px 32px 0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 24, color: C.soft }}>John Smith</span>
            <span style={{ background: C.gold, color: "#fff", fontSize: 15, padding: "4px 6px", borderRadius: 4 }}>Gold</span>
          </div>
          <div style={{ marginTop: 22, fontSize: 15, color: C.soft }}>Miles</div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <b style={{ fontSize: 26 }}>33,000</b><span style={{ fontSize: 15 }}><b style={{ fontWeight: 500 }}>22,000</b> <span style={{ color: C.soft }}>to Platinum</span></span>
          </div>
          <div style={{ marginTop: 12, height: 10, background: "#dedee3", display: "flex" }}>
            <i style={{ width: "27%", background: C.rolled }} /><i style={{ width: "22%", background: C.bar }} /><i style={{ width: "17%", background: `repeating-linear-gradient(90deg, ${C.bar} 0 2px, transparent 2px 5px)` }} />
          </div>
          {[["Rolled over from 2021", "7,000", C.rolled], ["Earned in 2022", "26,000", C.bar], ["Upcoming", "750", C.bar]].map(([a, b, c]) => (
            <div key={a} style={{ marginTop: 8, display: "flex", justifyContent: "space-between", fontSize: 15, color: C.soft }}><span><i style={{ display: "inline-block", width: 7, height: 10, background: c, marginRight: 10 }} />{a}</span><span>{b}</span></div>
          ))}
          {[[["Miles History", MI.history], ["Benefits", MI.star], ["Promotions", MI.offer], ["Partner Programs", MI.people]], [["Recent Activity", MI.list], ["Bag Tracker", MI.work], ["Sky Club", MI.lounge], ["AMEX Card", MI.card], ["Gift Card", MI.gift]]].map((group, g) => (
            <div key={g} style={{ marginTop: g ? 30 : 40 }}>
              {group.map(([n, d]) => <div key={n} style={{ fontSize: 15, color: C.soft, height: 32, display: "flex", alignItems: "center", gap: 12 }}><Icon d={d} size={18} color={C.soft} />{n}</div>)}
            </div>
          ))}
        </div>
        {/* Trips */}
        {/* The tabs sit on the gray, above everything, and the white column starts under them.
            The column's top lines up with the member's name and the transcript. */}
        <div style={{ position: "absolute", left: 420, top: 84, width: 580, height: 52, display: "flex", justifyContent: "center", gap: 44, alignItems: "flex-end", fontSize: 15, fontWeight: 600, color: C.soft, background: C.page }}>
          {["UPCOMING", "PAST", "CANCELED", "NEW"].map((n, k) => <span key={n} style={{ paddingBottom: 12, borderBottom: `3px solid ${k ? "transparent" : C.purple}`, color: k ? C.soft : C.text }}>{n}</span>)}
        </div>
        <div style={{ position: "absolute", left: 420, top: 136, width: 580, bottom: 0, background: C.center, borderRadius: "8px 8px 0 0", padding: 16 }}>
          <div style={{ display: "flex", gap: 16 }}>
            {["Date Range", "Passenger"].map((n) => <span key={n} style={{ width: 208, height: 40, border: `1px solid ${C.line}`, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 10px", fontSize: 16, color: C.soft }}>{n}<Icon d={MI.more} size={22} color={C.purple} /></span>)}
          </div>
          <div style={{ marginTop: 36, border: `1px solid ${C.line}`, borderRadius: 8 }}>
            <div style={{ height: 54, borderBottom: `1px solid ${C.line}`, display: "flex", alignItems: "center", padding: "0 16px", gap: 12, fontSize: 16 }}>
              <Icon d={MI.less} size={22} color={C.purple} /><span style={{ flex: 1 }}>DL00457</span><Icon d={PENCIL} /><Icon d={TRASH} />
            </div>
            <div style={{ padding: 16 }}>
              <div style={{ fontSize: 16, color: C.soft, lineHeight: "28px" }}>ATL - JFK<br />10/13/22</div>
              <div style={{ marginTop: 14, display: "flex", gap: 120, fontSize: 16 }}><b>11:30 am - 12:55 pm</b><b>0 stops</b></div>
              <div style={{ fontSize: 15, color: C.soft }}>1 hr 25 min</div>
              <div style={{ marginTop: 18 }}>
                {/* John Smith, with the actions that open under him */}
                <div style={{ height: (48 + panelH) * (1 - gone), opacity: 1 - gone, overflow: "hidden" }}>
                  <div style={{ borderRadius: 6, background: C.lavender }}>
                    {row("John Smith", "24A", 0, true)}
                    <div style={{ height: panelH, overflow: "hidden", padding: "0 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 16, fontWeight: 600, marginTop: 6 }}><Icon d={MI.alert} size={22} color={C.purple} />Actions</div>
                      <div style={{ marginTop: 12, background: "#fff", borderRadius: 6, padding: "12px 10px", fontSize: 15 }}>
                        <div style={{ fontWeight: 500 }}>Reassign UMNR</div>
                        <div style={{ color: C.faint, marginTop: 6 }}>Please choose a chaperone for Sophie Smith or cancel them from this flight.</div>
                        {["Stephanie Smith", "Cancel from flight"].map((n, k) => (
                          <div key={n} style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 10 }}>
                            <span style={{ width: 18, height: 18, borderRadius: 9, border: `2px solid ${C.soft}`, display: "grid", placeItems: "center" }}>{k === 0 && chosen && <i style={{ width: 9, height: 9, borderRadius: 5, background: C.soft }} />}</span>{n}
                          </div>
                        ))}
                      </div>
                      <div style={{ marginTop: 12, fontSize: 15, opacity: chosen ? 1 : 0.35, transition: "opacity .2s" }}>There are no other actions needed to remove John Smith from this flight. Please confirm removal from this flight with the customer.</div>
                      <div style={{ marginTop: 12, display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 28, fontSize: 16, fontWeight: 600 }}>
                        <span style={{ color: C.purple }}>Cancel</span>
                        <span style={{ background: C.purple, color: "#fff", padding: "8px 18px", borderRadius: 18, opacity: chosen ? 1 : 0.4 }}>Confirm</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div style={{ marginTop: 8 * (1 - gone) }}>{row("Stefanie Smith", "24B", 0)}</div>
                {row("Sophie Smith", "24C", 1)}
              </div>
            </div>
          </div>
          {[["DL00567", "ATL - EWR", "11/25/22"], ["DL00789", "ATL - CBG", "12/10/22"]].map(([a, b, c]) => (
            <div key={a} style={{ marginTop: 14, height: 54, border: `1px solid ${C.line}`, borderRadius: 8, display: "flex", alignItems: "center", padding: "0 16px", gap: 12, fontSize: 16 }}>
              <Icon d={MI.more} size={22} color={C.purple} /><span style={{ width: 160 }}>{a}</span><span style={{ flex: 1, color: C.soft }}>{b}</span><span style={{ color: C.soft }}>{c}</span>
            </div>
          ))}
        </div>
        {/* Transcript */}
        <div style={{ position: "absolute", left: 1024, top: 136, right: 24, bottom: 0, borderLeft: `1px solid ${C.line}`, padding: "0 18px" }}>
          <b style={{ fontSize: 16, color: C.soft }}>Transcript</b>
          <div style={{ marginTop: 34, display: "grid", gap: 22 }}>
            {SAYS.map(([at, them, words]) => {
              const u = span(t, at, at + 0.4);
              return <p key={at} style={{ margin: 0, fontSize: 15, lineHeight: "21px", color: them ? C.text : C.soft, fontWeight: them ? 600 : 400, opacity: u, transform: `translateY(${(1 - u) * 8}px)` }}>{words}</p>;
            })}
          </div>
        </div>
        {/* Undo toast */}
        <div style={{ position: "absolute", left: 1036, right: 24, top: 128, justifyContent: "space-between", background: C.toast, color: "#fff", borderRadius: 6, padding: "10px 16px", fontSize: 15, display: "flex", gap: 18, opacity: toast, transform: `translateY(${(1 - toast) * -10}px)` }}>
          Passenger John Smith removed<b style={{ color: "#b9b1f7" }}>UNDO</b>
        </div>
        {/* Cursor */}
        <svg width="22" height="28" viewBox="0 0 16 20" style={{ position: "absolute", left: at.x, top: at.y, transition: "left .5s cubic-bezier(.3,.7,.3,1), top .5s cubic-bezier(.3,.7,.3,1)", transform: `scale(${1 - pressed * 0.15})` }} aria-hidden>
          <path d="M2 2 L2 16 L6 12.5 L8.8 18 L11.2 17 L8.5 11.5 L13.5 11.5 Z" fill="#111" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

export function CancelFlow() {
  const [ref, t] = useClock(LOOP, 9.2);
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
    <div ref={ref} role="img" aria-label="The agent desktop: the call's transcript, then removing one passenger, settling the minor left behind, confirming, with undo">
      <DeviceFrame kind="laptop">
        <div ref={box} style={{ position: "relative", width: "100%", aspectRatio: `${W} / ${H}`, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
            <Screen t={t} />
          </div>
        </div>
      </DeviceFrame>
    </div>
  );
}
