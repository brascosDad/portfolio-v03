"use client";

import { useEffect, useRef, useState } from "react";
import { span, useClock } from "../use-clock";
import { DeviceFrame } from "../device-frame";

// The airline agent's desktop from the AKQA work, rebuilt from the recording so it stays
// sharp. The call comes in as a transcript; the agent removes one passenger, settles the
// unaccompanied minor left behind, confirms, and can still undo.
const C = {
  page: "#ffffff", side: "#f6f6f8", line: "#dcdce2", text: "#2b2b2b", soft: "#6e6e76", faint: "#9a9aa2",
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

function Icon({ d, size = 20, color = C.purple }: { d: string; size?: number; color?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
}
const PENCIL = "M4 20h4L19 9l-4-4L4 16v4z";
const TRASH = "M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13";

function Screen({ t }: { t: number }) {
  const fade = t < 0.3 ? span(t, 0, 0.3) : 1 - span(t, T.fadeOut, LOOP - 0.1);
  const hover = t >= T.hover;
  const open = span(t, T.trash, T.trash + 0.4) * (1 - span(t, T.confirm + 0.05, T.confirm + 0.35));
  const chosen = t >= T.radio;
  const gone = span(t, T.gone, T.gone + 0.45);
  const toast = span(t, T.gone + 0.2, T.gone + 0.6);
  const at = t < T.hover - 0.5 ? { x: 1100, y: 320 } : t < T.trash - 0.1 ? { x: 912, y: 492 } : t < T.radio - 0.4 ? { x: 912, y: 492 } : t < T.confirm - 0.5 ? { x: 452, y: 640 } : t < T.gone + 0.6 ? { x: 935, y: 788 } : { x: 860, y: 860 };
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
          {["M7 17l5-10 5 10M12 7v10", "M6 4l6 8 6-8M12 12v8", "M6 6h.01M12 6h.01M18 6h.01M6 12h.01M12 12h.01M18 12h.01M6 18h.01M12 18h.01M18 18h.01"].map((d, k) => (
            <span key={k} style={{ width: 42, height: 42, borderRadius: 21, border: `1px solid ${C.line}`, display: "grid", placeItems: "center", marginLeft: 16 }}><Icon d={d} size={18} color={k === 2 ? C.purple : C.text} /></span>
          ))}
          <span style={{ marginLeft: 16, width: 42, height: 42, borderRadius: 21, background: C.purple, display: "grid", placeItems: "center" }}><Icon d="M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" size={18} color="#fff" /></span>
          <b style={{ marginLeft: 10, fontSize: 16 }}>DL0089DF</b>
          <span style={{ flex: 1 }} />
          {["M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8h.01M11 12h1v5", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM6 18a7 7 0 0 1 12 0"].map((d, k) => <span key={k} style={{ marginLeft: 22 }}><Icon d={d} size={20} color={C.soft} /></span>)}
        </div>
        {/* The member */}
        <div style={{ position: "absolute", left: 0, top: 73, width: 400, bottom: 0, background: C.side, padding: "60px 32px 0" }}>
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
          {[["Miles History", "Benefits", "Promotions", "Partner Programs"], ["Recent Activity", "Bag Tracker", "Sky Club", "AMEX Card", "Gift Card"]].map((group, g) => (
            <div key={g} style={{ marginTop: g ? 30 : 40 }}>
              {group.map((n) => <div key={n} style={{ fontSize: 15, color: C.soft, height: 32, display: "flex", alignItems: "center", gap: 12 }}><i style={{ width: 16, height: 16, borderRadius: 4, border: `1.5px solid ${C.faint}` }} />{n}</div>)}
            </div>
          ))}
        </div>
        {/* Trips */}
        <div style={{ position: "absolute", left: 400, top: 73, width: 620, height: 60, display: "flex", gap: 48, paddingLeft: 128, alignItems: "flex-end", fontSize: 15, fontWeight: 600, color: C.soft }}>
          {["UPCOMING", "PAST", "CANCELED", "NEW"].map((n, k) => <span key={n} style={{ paddingBottom: 10, borderBottom: k ? "none" : `3px solid ${C.purple}`, color: k ? C.soft : C.text }}>{n}</span>)}
        </div>
        <div style={{ position: "absolute", left: 400, top: 160, width: 600, bottom: 0, border: `1px solid ${C.line}`, borderBottom: "none", borderRadius: "8px 8px 0 0", padding: 16 }}>
          <div style={{ display: "flex", gap: 16 }}>
            {["Date Range", "Passenger"].map((n) => <span key={n} style={{ width: 208, height: 40, border: `1px solid ${C.line}`, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 10px", fontSize: 16, color: C.soft }}>{n}<Icon d="M6 9l6 6 6-6" size={16} color={C.purple} /></span>)}
          </div>
          <div style={{ marginTop: 36, border: `1px solid ${C.line}`, borderRadius: 8 }}>
            <div style={{ height: 54, borderBottom: `1px solid ${C.line}`, display: "flex", alignItems: "center", padding: "0 16px", gap: 12, fontSize: 16 }}>
              <Icon d="M6 15l6-6 6 6" size={16} color={C.purple} /><span style={{ flex: 1 }}>DL00457</span><Icon d={PENCIL} /><Icon d={TRASH} />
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
                      <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 16, fontWeight: 600, marginTop: 6 }}><span style={{ width: 20, height: 20, borderRadius: 10, background: C.purple, color: "#fff", fontSize: 13, display: "grid", placeItems: "center" }}>!</span>Actions</div>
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
              <Icon d="M6 9l6 6 6-6" size={16} color={C.purple} /><span style={{ width: 160 }}>{a}</span><span style={{ flex: 1, color: C.soft }}>{b}</span><span style={{ color: C.soft }}>{c}</span>
            </div>
          ))}
        </div>
        {/* Transcript */}
        <div style={{ position: "absolute", left: 1024, top: 160, right: 24, bottom: 0, background: C.side, borderRadius: "8px 8px 0 0", padding: "24px 18px" }}>
          <b style={{ fontSize: 16, color: C.soft }}>Transcript</b>
          <div style={{ marginTop: 34, display: "grid", gap: 22 }}>
            {SAYS.map(([at, them, words]) => {
              const u = span(t, at, at + 0.4);
              return <p key={at} style={{ margin: 0, fontSize: 15, lineHeight: "21px", color: them ? C.text : C.soft, fontWeight: them ? 600 : 400, opacity: u, transform: `translateY(${(1 - u) * 8}px)` }}>{words}</p>;
            })}
          </div>
        </div>
        {/* Undo toast */}
        <div style={{ position: "absolute", right: 24, top: 90, background: C.toast, color: "#fff", borderRadius: 6, padding: "10px 16px", fontSize: 15, display: "flex", gap: 18, opacity: toast, transform: `translateY(${(1 - toast) * -10}px)` }}>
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
