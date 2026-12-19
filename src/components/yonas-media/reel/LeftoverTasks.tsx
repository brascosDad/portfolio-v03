"use client";

import { memo, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { useClock, useNarrow } from "../../use-clock";
import { COLORS, FONTS } from "./tokens";

// Leftover tasks. Closed, it's just a number: that many things are waiting, and that's
// all you need to know while you're booking. Click it and lighter yellow ripples out from
// where you clicked, like a stone dropped in water, pushing the number and the title off,
// and the tasks come in with when they're due. Long tasks wrap rather than cut off, and
// the list scrolls if they need the room, fading out above the link to the full list. Check one off and the count goes down; close it
// and the card shows what's left. Leave it alone for a minute and it settles back.
export const TASKS = [
  { id: "fillmore", text: "Contact the Fillmore East manager", due: "Today, 5 PM", soon: true },
  { id: "instagram", text: "Have Stacy start an Instagram campaign for Making Movies", due: "Tomorrow" },
  { id: "ryman", text: "Send the Ryman contract to Kylie", due: "Friday" },
];

const PALE = "#fff3b8"; // the lighter yellow, so the tasks are easy to read
const IDLE = 60_000; // a minute alone and it goes back to the number

// The ripple is water, not a graphic: every click drops a stone where you clicked. The
// new color (pale to open, the card's own yellow to close) spreads out from there with a
// wobbling edge, and swells run out ahead of it, each a bright crest with a soft shadow
// behind, thinning and fading as they go. Closing ripples out from the close button too.
// Calm water: two soft swells, a slow spread (picked Dec 12 over fill, water and splash).
const RIPPLE = { swells: 2, crest: 0.35, trough: 0.08, wobble: 8, time: 1.9 };
type Drop = { id: number; open: boolean; origin: [number, number] };

// One stone in the water: the new color spreading, and its swells
// On a phone the water skips its live filter (moving noise, displacement and a blur over
// the whole card): phones draw SVG filters on the processor every frame, which made it
// slow and jerky. The color still spreads and the swells still roll out, just smooth.
// Memo, so the demo's clock ticking every frame doesn't redraw the water.
const Ripple = memo(function Ripple({ drop, look, k, card, plain }: { drop: Drop; look: typeof RIPPLE; k: number; card: string; plain?: boolean }) {
  const id = `water-${card}-${drop.id}`;
  const cx = `${drop.origin[0] * 100}%`;
  const cy = `${drop.origin[1] * 100}%`;
  const color = drop.open ? PALE : COLORS.secondaryContainer;
  // On the pale yellow the crest is white and the trough a deep yellow; on the card's own
  // yellow the crest is pale
  const crest = drop.open ? "255, 255, 255" : "255, 246, 205";
  const time = { "--t": `${look.time}s` } as CSSProperties;
  // Once the water is still, the swells go and the color keeps a plain edge
  const [moving, setMoving] = useState(true);
  useEffect(() => {
    const still = setTimeout(() => setMoving(false), (look.time + look.swells * 0.2) * 1000 + 100);
    return () => clearTimeout(still);
  }, [look]);
  return (
    <g>
      {!plain && <defs>
        <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={drop.id % 97}>
            <animate attributeName="baseFrequency" values="0.035;0.012" dur={`${look.time}s`} fill="freeze" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" scale={look.wobble * k} xChannelSelector="R" yChannelSelector="G" />
          <feGaussianBlur stdDeviation={0.8 * k} />
        </filter>
      </defs>}
      <circle className="drop-fill" cx={cx} cy={cy} r={450 * k} fill={color} filter={moving && !plain ? `url(#${id})` : undefined} style={time} />
      {moving && Array.from({ length: look.swells }, (_, n) => {
        const ring = { ...time, animationDelay: `${n * 0.2}s` } as CSSProperties;
        return (
          <g key={n} filter={plain ? undefined : `url(#${id})`}>
            {/* Gives the group the card's size, so the filter never works on nothing */}
            <rect width="100%" height="100%" fill="none" />
            <circle className="drop-swell" cx={cx} cy={cy} r={330 * k} fill="none" stroke={`rgba(110, 92, 0, ${look.trough * (1 - n * 0.2)})`} strokeWidth={6 * k} vectorEffect="non-scaling-stroke" style={ring} />
            <circle className="drop-swell" cx={cx} cy={cy} r={322 * k} fill="none" stroke={`rgba(${crest}, ${look.crest * (1 - n * 0.2)})`} strokeWidth={3 * k} vectorEffect="non-scaling-stroke" style={ring} />
          </g>
        );
      })}
    </g>
  );
});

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
  onClose?: (origin?: [number, number]) => void;
  interactive?: boolean;
  // Bigger type for the close-up under the monitor
  big?: boolean;
  // The number shown closed, if it isn't simply what's left (the demo resets it)
  count?: number;
  // Phone version: taller, each due date under its task instead of beside it, so the
  // task text gets the whole width and the three tasks fit without crowding
  narrow?: boolean;
}

export function TaskCard({ open, origin, done, hover, onOpen, onToggle, onHover, onClose, interactive, big, count, narrow }: TaskCardProps) {
  const k = big ? (narrow ? 1.15 : 1.3) : 1;
  const left = count ?? TASKS.length - done.length;
  const ease = "cubic-bezier(.3,.7,.3,1)";
  const look = RIPPLE;
  // Every open and every close drops a new stone on top of the last one
  const [drops, setDrops] = useState<Drop[]>([]);
  const [was, setWas] = useState(open);
  if (was !== open) {
    setWas(open);
    setDrops((d) => [...d.slice(-1), { id: (d.at(-1)?.id ?? 0) + 1, open, origin }]);
  }
  const root = useRef<HTMLDivElement>(null);
  const card = useId().replace(/:/g, "");
  // Where on the card a click was, 0 to 1 across and down
  const spot = (x: number, y: number): [number, number] => {
    const r = root.current?.getBoundingClientRect();
    return r ? [(x - r.left) / r.width, (y - r.top) / r.height] : [0.92, 0.12];
  };
  const closeFrom = (el: Element | null) => {
    const b = el?.getBoundingClientRect();
    onClose?.(b ? spot(b.left + b.width / 2, b.top + b.height / 2) : undefined);
  };
  return (
    <div
      ref={root}
      data-task-card
      onKeyDown={(e) => {
        if (interactive && open && e.key === "Escape") closeFrom(root.current?.querySelector("[data-close]") ?? null);
      }}
      style={{
        position: "relative",
        overflow: "hidden",
        background: COLORS.secondaryContainer,
        padding: 20 * k,
        border: "1px solid rgba(0, 0, 0, 0.07)",
        boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05), 0 8px 20px -6px rgba(0, 0, 0, 0.10)",
        height: narrow ? 300 : (big ? 200 : 140) * k,
        fontFamily: FONTS.body,
        color: COLORS.onSurface,
      }}
    >
      {/* The water: each stone's color and swells, the newest on top */}
      <svg aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
        {drops.map((d) => <Ripple key={d.id} drop={d} look={look} k={k} card={card} plain={narrow} />)}
      </svg>
      {/* The warning sign stays, quieter once it's been read */}
      <div aria-hidden style={{ position: "absolute", right: -18 * k, top: "50%", transform: `translateY(-50%) scale(${k})`, transformOrigin: "100% 50%", opacity: open ? 0.1 : left ? 0.32 : 0.12, color: "#705d00", transition: "opacity .5s" }}>
        <svg width="90" height="90" viewBox="0 0 90 90" fill="none"><path d="M45 10L82 76H8L45 10Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" /><path d="M45 38V54" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /><circle cx="45" cy="64" r="3" fill="currentColor" /></svg>
      </div>
      {/* Closed: the title and the number, pushed off by the ripple and back after it */}
      <div aria-hidden={open} style={{ position: "relative", transform: open ? `translate(${(0.5 - origin[0]) * 60 - 30}px, -46px)` : "none", opacity: open ? 0 : 1, transition: `transform .45s ${ease} ${open ? "0s" : ".45s"}, opacity .3s ${open ? "0s" : ".55s"}` }}>
        <span style={{ display: "block", fontFamily: FONTS.display, fontSize: 10 * k, fontWeight: 500, letterSpacing: "0.12em", textTransform: "uppercase", color: COLORS.onSecondaryContainer, marginBottom: 8 * k }}>Leftover tasks</span>
        <span key={left} className="task-count" style={{ display: "block", fontFamily: FONTS.display, fontSize: 38 * k, fontWeight: 700, letterSpacing: "-0.02em", color: COLORS.onSecondaryContainer, lineHeight: 1 }}>{left}</span>
      </div>
      {/* Closed, the whole card is one button */}
      {interactive && !open && (
        <button
          type="button"
          aria-label={`Leftover tasks ${left}`}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            onOpen?.([(e.clientX - r.left) / r.width || 0.5, (e.clientY - r.top) / r.height || 0.5]);
          }}
          style={{ position: "absolute", inset: 0, zIndex: 2, border: 0, padding: 0, background: "transparent", cursor: "pointer" }}
        />
      )}
      {/* Open: the tasks, each with when it's due. Long ones wrap; the list scrolls. */}
      <div inert={!open} style={{ position: "absolute", left: 14 * k, right: 14 * k, top: 12 * k, bottom: 10 * k, display: "flex", flexDirection: "column", opacity: open ? 1 : 0, transform: open ? "none" : "translateY(10px)", transition: `opacity ${open ? ".3s" : ".15s"} ${open ? ".5s" : "0s"}, transform .4s ${ease} ${open ? ".45s" : "0s"}`, pointerEvents: open ? "auto" : "none" }}>
        <div style={{ flexShrink: 0, display: "flex", justifyContent: "space-between", alignItems: "center", padding: `0 ${6 * k}px ${6 * k}px` }}>
          <span style={{ fontFamily: FONTS.display, fontSize: 10 * k, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: COLORS.onSecondaryContainer }}>{TASKS.length - done.length} left to do</span>
          <button type="button" data-close onClick={(e) => (e.detail ? onClose?.(spot(e.clientX, e.clientY)) : closeFrom(e.currentTarget))} tabIndex={interactive ? 0 : -1} aria-label="Close the task list" style={{ border: 0, background: "transparent", padding: 2, cursor: interactive ? "pointer" : "default", color: COLORS.onSecondaryContainer, display: "flex" }}>
            <svg width={14 * k} height={14 * k} viewBox="0 0 16 16"><path d="m3 3 10 10M13 3 3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </button>
        </div>
        <div role="group" aria-label="Tasks" tabIndex={interactive && open ? 0 : -1} style={{ flex: 1, minHeight: 0, overflowY: "auto", scrollbarWidth: "thin", maskImage: "linear-gradient(to bottom, #000 55%, transparent)" }}>
          {TASKS.map((task) => {
            const isDone = done.includes(task.id);
            const hovered = hover === task.id;
            return (
              <div
                key={task.id}
                onPointerEnter={() => onHover?.(task.id)}
                onPointerLeave={() => onHover?.(null)}
                style={{ display: "flex", alignItems: "flex-start", gap: 8 * k, padding: `${5 * k}px ${6 * k}px`, background: hovered ? "rgba(255, 255, 255, 0.7)" : "transparent", transition: "background .15s" }}
              >
                <button
                  type="button"
                  data-box={task.id}
                  tabIndex={open && interactive ? 0 : -1}
                  onClick={() => onToggle?.(task.id)}
                  aria-label={isDone ? `Mark "${task.text}" not done` : `Mark "${task.text}" done`}
                  aria-pressed={isDone}
                  style={{ flexShrink: 0, marginTop: 1 * k, width: 16 * k, height: 16 * k, border: `2px solid ${isDone || hovered ? COLORS.onSurface : COLORS.outline}`, background: isDone ? COLORS.onSurface : "transparent", color: "#fff", display: "grid", placeItems: "center", cursor: interactive ? "pointer" : "default", padding: 0, transition: "background .15s" }}
                >
                  {isDone && <svg width={10 * k} height={10 * k} viewBox="0 0 12 12"><path d="m2.5 6.2 2.3 2.3 4.7-5" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>}
                </button>
                <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: narrow ? "column" : "row", gap: narrow ? 2 : 8 * k }}>
                  <span style={{ flex: 1, minWidth: 0, fontSize: 12 * k, lineHeight: 1.3, color: isDone ? COLORS.outline : COLORS.onSurface, textDecoration: isDone ? "line-through" : "none", transition: "color .2s" }}>{task.text}</span>
                  <span style={{ flexShrink: 0, fontSize: 10.5 * k, lineHeight: 1.5, fontWeight: task.soon && !isDone ? 700 : 500, color: task.soon && !isDone ? COLORS.urgencyRed : COLORS.onSurfaceVariant }}>
                    {task.due}
                  </span>
                </span>
              </div>
            );
          })}
        </div>
        {/* The rest of the list lives on its own page. It stays put under the list, so the
            last task fades out above it and you can tell there's more to scroll. */}
        <span style={{ flexShrink: 0, display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 4 * k, padding: `${4 * k}px ${6 * k}px ${2 * k}px`, fontSize: 11 * k, fontWeight: 600, color: COLORS.onSecondaryContainer, cursor: interactive ? "pointer" : "default" }}>
          Full task list
          <svg width={10 * k} height={10 * k} viewBox="0 0 10 10" aria-hidden><path d="m3.5 2 3 3-3 3" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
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
      if (Date.now() - touched.current > IDLE) setState((s) => ({ ...s, open: false, hover: null }));
    }, 2000);
    return () => clearInterval(timer);
  }, [state.open]);

  return (
    <TaskCard
      {...state}
      interactive={interactive}
      onOpen={(origin) => { poke(); setState((s) => ({ ...s, open: true, origin })); }}
      onClose={(origin) => setState((s) => ({ ...s, open: false, hover: null, origin: origin ?? [0.92, 0.12] }))}
      onToggle={(id) => { poke(); setState((s) => ({ ...s, done: s.done.includes(id) ? s.done.filter((d) => d !== id) : [...s.done, id] })); }}
      onHover={(id) => { poke(); setState((s) => ({ ...s, hover: id })); }}
    />
  );
}

// The close-up under the monitor plays it by itself: the cursor comes in, opens it,
// checks off the first two (the third sits faded under the link, where nobody could
// read it), closes it (it says 1), and leaves. Then the whole card blinks out and back
// as 3, so it's plain the story is starting over, and the cursor comes back in.
const LOOP = 9;
const STEPS = { enter: 0.2, click: 1.3, marks: [3.0, 3.9], close: 5.0, leave: 5.9, reset: 7.4 };
const BLINK = 0.28; // half the blink, in seconds

function Cursor({ x, y, pressed }: { x: number; y: number; pressed: number }) {
  return (
    <div style={{ position: "absolute", left: `${x}%`, top: `${y}%`, transition: "left .6s cubic-bezier(.3,.7,.3,1), top .6s cubic-bezier(.3,.7,.3,1)", pointerEvents: "none", zIndex: 4 }}>
      <span style={{ position: "absolute", left: -14, top: -14, width: 28, height: 28, borderRadius: "50%", border: `2px solid ${COLORS.onSurface}`, opacity: pressed * 0.5, transform: `scale(${1.4 - pressed * 0.6})` }} />
      <svg width="16" height="20" viewBox="0 0 16 20" style={{ position: "absolute", left: -2, top: -2, transform: `scale(${1 - pressed * 0.12})`, transformOrigin: "2px 2px" }} aria-hidden>
        <path d="M2 2 L2 16 L6 12.5 L8.8 18 L11.2 17 L8.5 11.5 L13.5 11.5 Z" fill={COLORS.onSurface} stroke={COLORS.surfaceLowest} strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

type Spots = { boxes: [number, number][]; close: [number, number] };

export function LeftoverTasksDemo() {
  const [ref, t] = useClock(LOOP, 4.3);
  const narrow = useNarrow(ref);
  const card = useRef<HTMLDivElement>(null);
  // Where the checkboxes and the close button actually are, measured, since long tasks wrap
  const [spots, setSpots] = useState<Spots>({ boxes: [[9, 34], [9, 52], [9, 74]], close: [93, 14] });
  const open = t >= STEPS.click && t < STEPS.close;
  // Measured once the list has settled (it slides in over 0.85 s), not on the click
  // itself: that frame already mounts the ripple and starts the list, and measuring there
  // too stalled it on phones. The cursor doesn't head for a checkbox until a second in.
  const settled = t >= STEPS.click + 0.9 && t < STEPS.close;
  useLayoutEffect(() => {
    const el = card.current;
    if (!el || !settled) return;
    const r = el.getBoundingClientRect();
    const at = (n: Element | null): [number, number] => {
      const b = n?.getBoundingClientRect();
      return b ? [Math.round(((b.left + b.width / 2 - r.left) / r.width) * 100), Math.round(((b.top + b.height / 2 - r.top) / r.height) * 100)] : [50, 50];
    };
    const found: Spots = { boxes: TASKS.map((x) => at(el.querySelector(`[data-box="${x.id}"]`))), close: at(el.querySelector("[data-close]")) };
    setSpots((s) => (JSON.stringify(s) === JSON.stringify(found) ? s : found));
  }, [settled, narrow]);

  const done = TASKS.filter((_, i) => t >= STEPS.marks[i] && t < STEPS.reset).map((x) => x.id);
  const next = STEPS.marks.findIndex((m) => t < m + 0.1);
  const hover = open && t >= STEPS.click + 1 && next >= 0 ? TASKS[next].id : null;
  const pressed = [STEPS.click, ...STEPS.marks, STEPS.close].reduce((p, c) => Math.max(p, t >= c && t < c + 0.28 ? 1 - (t - c) / 0.28 : 0), 0);
  // Off the edge, in, open, each checkbox, close, and off the edge again
  const away = { x: 112, y: 125 };
  const at =
    t < STEPS.enter ? away :
    t < STEPS.click + 1 ? { x: 30, y: 52 } :
    next >= 0 ? { x: spots.boxes[next][0], y: spots.boxes[next][1] } :
    t < STEPS.close + 0.2 ? { x: spots.close[0], y: spots.close[1] } :
    t < STEPS.leave ? { x: 70, y: 62 } : away;
  // Out and back in around the reset, so the 3 reads as the start
  const blink = Math.min(1, Math.abs(t - STEPS.reset) / BLINK);
  const origin: [number, number] = t >= STEPS.close ? [spots.close[0] / 100, spots.close[1] / 100] : [0.3, 0.45];
  return (
    <div ref={ref} role="img" aria-label="Leftover tasks: click the count and the three tasks open with when they're due, the first two get checked off, it closes showing one left, then starts over at three" style={{ position: "relative", width: "100%", maxWidth: 420, margin: "0 auto", padding: narrow ? 8 : 20, overflow: "hidden" }}>
      <div ref={card} inert aria-hidden style={{ position: "relative", opacity: blink, transform: `scale(${0.97 + 0.03 * blink})` }}>
        <TaskCard open={open} origin={origin} done={done} hover={hover} big narrow={narrow} />
        <Cursor x={at.x} y={at.y} pressed={pressed} />
      </div>
    </div>
  );
}
