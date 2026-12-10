"use client";

import { useEffect, useRef, useState } from "react";
import { span, useClock } from "../../use-clock";
import { COLORS, FONTS } from "./tokens";

// Leftover tasks. Closed, it's just a number: three things are waiting, and that's all
// you need to know while you're booking. Click it and a ripple of lighter yellow runs
// out from where you clicked, pushing the number and the title off, and the three tasks
// come in with when they're due. Hover a task to mark it done. Leave it alone for a
// minute and it settles back to the number.
export const TASKS = [
  { id: "fillmore", text: "Contact the Fillmore East manager", due: "Today, 5 PM", soon: true },
  { id: "instagram", text: "Have Stacy start an Instagram campaign for Making Movies", due: "Tomorrow" },
  { id: "ryman", text: "Send the Ryman contract to Kylie", due: "Friday" },
];

const PALE = "#fff3b8"; // the lighter yellow, so the tasks are easy to read
const IDLE = 60_000; // a minute alone and it goes back to the number

export interface TaskCardState {
  open: boolean;
  origin: [number, number]; // where the ripple starts, 0 to 1 across and down
  done: string[];
  hover: string | null;
}

interface TaskCardProps extends TaskCardState {
  onOpen?: (origin: [number, number]) => void;
  onToggle?: (id: string) => void;
  onHover?: (id: string | null) => void;
  onClose?: () => void;
  interactive?: boolean;
  // Bigger type for the close-up under the monitor
  big?: boolean;
}

export function TaskCard({ open, origin, done, hover, onOpen, onToggle, onHover, onClose, interactive, big }: TaskCardProps) {
  const k = big ? 1.3 : 1;
  const left = TASKS.length - done.length;
  const ease = "cubic-bezier(.3,.7,.3,1)";
  return (
    <div
      role={interactive && !open ? "button" : undefined}
      tabIndex={interactive && !open ? 0 : undefined}
      aria-label={interactive && !open ? `Leftover tasks: ${left}. Show them.` : undefined}
      onClick={(e) => {
        if (open || !interactive) return;
        const r = e.currentTarget.getBoundingClientRect();
        onOpen?.([(e.clientX - r.left) / r.width || 0.5, (e.clientY - r.top) / r.height || 0.5]);
      }}
      onKeyDown={(e) => {
        if (!interactive) return;
        if (!open && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onOpen?.([0.5, 0.5]);
        }
        if (open && e.key === "Escape") onClose?.();
      }}
      style={{
        position: "relative",
        overflow: "hidden",
        background: COLORS.secondaryContainer,
        padding: 20 * k,
        border: "1px solid rgba(0, 0, 0, 0.07)",
        boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05), 0 8px 20px -6px rgba(0, 0, 0, 0.10)",
        minHeight: 140 * k,
        height: open ? 162 * k : 140 * k,
        transition: `height .45s ${ease}`,
        cursor: interactive && !open ? "pointer" : "default",
        fontFamily: FONTS.body,
        color: COLORS.onSurface,
      }}
    >
      {/* The ripple, lighter yellow, from where you clicked */}
      <span
        aria-hidden
        style={{
          position: "absolute",
          left: `${origin[0] * 100}%`,
          top: `${origin[1] * 100}%`,
          width: 900 * k,
          height: 900 * k,
          marginLeft: -450 * k,
          marginTop: -450 * k,
          borderRadius: "50%",
          background: PALE,
          transform: `scale(${open ? 1 : 0})`,
          transition: `transform .6s ${ease}`,
        }}
      />
      {/* The warning sign stays, quieter once it's been read */}
      <div aria-hidden style={{ position: "absolute", right: -18 * k, top: "50%", transform: `translateY(-50%) scale(${k})`, transformOrigin: "100% 50%", opacity: open ? 0.1 : 0.32, color: "#705d00", transition: "opacity .5s" }}>
        <svg width="90" height="90" viewBox="0 0 90 90" fill="none"><path d="M45 10L82 76H8L45 10Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" /><path d="M45 38V54" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /><circle cx="45" cy="64" r="3" fill="currentColor" /></svg>
      </div>
      {/* Closed: the title and the number, pushed off by the ripple */}
      <div aria-hidden={open} style={{ position: "relative", transform: open ? `translate(${(0.5 - origin[0]) * 60 - 30}px, -46px)` : "none", opacity: open ? 0 : 1, transition: `transform .45s ${ease}, opacity .2s` }}>
        <span style={{ display: "block", fontFamily: FONTS.display, fontSize: 10 * k, fontWeight: 500, letterSpacing: "0.12em", textTransform: "uppercase", color: COLORS.onSecondaryContainer, marginBottom: 8 * k }}>Leftover tasks</span>
        <span style={{ display: "block", fontFamily: FONTS.display, fontSize: 38 * k, fontWeight: 700, letterSpacing: "-0.02em", color: COLORS.onSecondaryContainer, lineHeight: 1 }}>{left}</span>
      </div>
      {/* Open: the tasks, each with when it's due */}
      <div aria-hidden={!open} style={{ position: "absolute", left: 14 * k, right: 14 * k, top: 12 * k, opacity: open ? 1 : 0, transform: open ? "none" : "translateY(10px)", transition: `opacity .3s ${open ? ".45s" : "0s"}, transform .4s ${ease} ${open ? ".4s" : "0s"}`, pointerEvents: open ? "auto" : "none" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: `0 ${6 * k}px ${6 * k}px` }}>
          <span style={{ fontFamily: FONTS.display, fontSize: 10 * k, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: COLORS.onSecondaryContainer }}>{left} left to do</span>
          {interactive && (
            <button type="button" onClick={onClose} aria-label="Close the task list" style={{ border: 0, background: "transparent", padding: 2, cursor: "pointer", color: COLORS.onSecondaryContainer, display: "flex" }}>
              <svg width={14 * k} height={14 * k} viewBox="0 0 16 16"><path d="m3 3 10 10M13 3 3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
          )}
        </div>
        {TASKS.map((task) => {
          const isDone = done.includes(task.id);
          const hovered = hover === task.id;
          return (
            <div
              key={task.id}
              onPointerEnter={() => onHover?.(task.id)}
              onPointerLeave={() => onHover?.(null)}
              style={{ display: "flex", alignItems: "center", gap: 8 * k, padding: `${6 * k}px`, background: hovered ? "rgba(255, 255, 255, 0.7)" : "transparent", transition: "background .15s" }}
            >
              <button
                type="button"
                tabIndex={open && interactive ? 0 : -1}
                onClick={() => onToggle?.(task.id)}
                aria-label={isDone ? `Mark "${task.text}" not done` : `Mark "${task.text}" done`}
                aria-pressed={isDone}
                style={{ flexShrink: 0, width: 16 * k, height: 16 * k, border: `2px solid ${isDone || hovered ? COLORS.onSurface : COLORS.outline}`, background: isDone ? COLORS.onSurface : "transparent", color: "#fff", display: "grid", placeItems: "center", cursor: interactive ? "pointer" : "default", padding: 0, transition: "background .15s" }}
              >
                {isDone && <svg width={10 * k} height={10 * k} viewBox="0 0 12 12"><path d="m2.5 6.2 2.3 2.3 4.7-5" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>}
              </button>
              <span style={{ flex: 1, minWidth: 0, fontSize: 12 * k, lineHeight: 1.25, color: isDone ? COLORS.outline : COLORS.onSurface, textDecoration: isDone ? "line-through" : "none", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", transition: "color .2s" }}>{task.text}</span>
              <span style={{ flexShrink: 0, fontSize: 10.5 * k, fontWeight: task.soon && !isDone ? 700 : 500, color: task.soon && !isDone ? COLORS.urgencyRed : COLORS.onSurfaceVariant }}>
                {hovered && !isDone ? "Mark done" : task.due}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// On the monitor: yours to click. A minute alone and it goes back to the number.
export function LeftoverTasks({ interactive }: { interactive: boolean }) {
  const [state, setState] = useState<TaskCardState>({ open: false, origin: [0.5, 0.5], done: [], hover: null });
  const touched = useRef(0);
  const poke = () => { touched.current = Date.now(); };

  useEffect(() => {
    if (!state.open) return;
    const timer = setInterval(() => {
      if (Date.now() - touched.current > IDLE) setState({ open: false, origin: [0.5, 0.5], done: [], hover: null });
    }, 2000);
    return () => clearInterval(timer);
  }, [state.open]);

  return (
    <TaskCard
      {...state}
      interactive={interactive}
      onOpen={(origin) => { poke(); setState((s) => ({ ...s, open: true, origin })); }}
      onClose={() => setState({ open: false, origin: [0.5, 0.5], done: [], hover: null })}
      onToggle={(id) => { poke(); setState((s) => ({ ...s, done: s.done.includes(id) ? s.done.filter((d) => d !== id) : [...s.done, id] })); }}
      onHover={(id) => { poke(); setState((s) => ({ ...s, hover: id })); }}
    />
  );
}

// The close-up under the monitor plays it by itself: a click, the ripple, the list,
// a hover, one marked done, and back.
const LOOP = 11;
const STEPS = { click: 1.2, hover: 3.4, mark: 4.6, close: 9.2 };

function Cursor({ x, y, pressed }: { x: number; y: number; pressed: number }) {
  return (
    <div style={{ position: "absolute", left: `${x}%`, top: `${y}%`, transition: "left .5s cubic-bezier(.3,.7,.3,1), top .5s cubic-bezier(.3,.7,.3,1)", pointerEvents: "none", zIndex: 4 }}>
      <span style={{ position: "absolute", left: -14, top: -14, width: 28, height: 28, borderRadius: "50%", border: `2px solid ${COLORS.onSurface}`, opacity: pressed * 0.5, transform: `scale(${1.4 - pressed * 0.6})` }} />
      <svg width="16" height="20" viewBox="0 0 16 20" style={{ position: "absolute", left: -2, top: -2, transform: `scale(${1 - pressed * 0.12})`, transformOrigin: "2px 2px" }} aria-hidden>
        <path d="M2 2 L2 16 L6 12.5 L8.8 18 L11.2 17 L8.5 11.5 L13.5 11.5 Z" fill={COLORS.onSurface} stroke={COLORS.surfaceLowest} strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export function LeftoverTasksDemo() {
  const [ref, t] = useClock(LOOP, STEPS.mark + 1.5);
  const open = t >= STEPS.click && t < STEPS.close;
  const hover = t >= STEPS.hover && t < STEPS.close ? "fillmore" : null;
  const done = t >= STEPS.mark && t < STEPS.close ? ["fillmore"] : [];
  const pressed = [STEPS.click, STEPS.mark].reduce((p, c) => Math.max(p, t >= c && t < c + 0.28 ? 1 - (t - c) / 0.28 : 0), 0);
  const at = t < STEPS.click - 0.5 ? { x: 80, y: 82 } : t < STEPS.hover - 0.5 ? { x: 30, y: 52 } : t < STEPS.close ? { x: 13, y: 33 } : { x: 80, y: 82 };
  const fade = t < 0.3 ? span(t, 0, 0.3) : 1 - span(t, LOOP - 0.4, LOOP);
  return (
    <div ref={ref} role="img" aria-label="Leftover tasks: click the count and the three tasks open with when they're due; one gets marked done" style={{ position: "relative", width: "100%", maxWidth: 440, margin: "0 auto", padding: 24, background: COLORS.bg, opacity: fade }}>
      {/* Room for it open, so the cell never changes size */}
      <div style={{ height: 162 * 1.3 }}>
        <TaskCard open={open} origin={[0.3, 0.45]} done={done} hover={hover} big />
      </div>
      <Cursor x={at.x} y={at.y} pressed={pressed} />
    </div>
  );
}
