"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DRINKS, engine, PEN_CHOSEN, PENS, PICKS } from "@/lib/engine";
import type { BayPick, BayPose, createBay } from "@/lib/engine-bay";
import { clamp, ease } from "@/lib/motion";
import { HoodHandle } from "./hood-handle";
import { IRIS } from "./spout";

// Where the navigation ends, which is where the white sheet hinges. It's shorter on a
// phone, so it's measured.
const navEnd = () => Math.round(document.querySelector("nav")?.getBoundingClientRect().bottom ?? 72);
// The gray sheet is cut bigger than the opening in the white one, so the white laps over
// its edge all the way round, like a door over its frame. Shut, you never see the gap;
// open, the gray's hinge sits up behind the white's edge, clear of the white's own hinge.
const lapFor = (gutter: number) => Math.min(10, Math.max(4, gutter - 4));
// The white land under the gray matches the land above it, so the opening sits centered
// in its frame, the way you'd cut it.
// The gray box sits on the bottom of the hero and grows up from it. Work its top out from
// layout sizes (offsetHeight), not where it is on screen, so its grow-in on page load
// can't move the line or the handle.
const land = () => {
  const hero = document.querySelector<HTMLElement>(".hero");
  const box = hero?.querySelector<HTMLElement>(".hero-design");
  if (!hero || !box) return 14;
  const top = hero.getBoundingClientRect().top + hero.offsetHeight - box.offsetHeight;
  return Math.max(14, Math.round(top - navEnd()));
};
const CAMERA = 90; // how far you step back to look in
const LENS = 2600;
// Degrees. The gray opens a little less, so it ends up leaning on the white.
const WHITE = { open: 99, after: 0.7, speed: 2 };
const GRAY = { open: 92, after: 3.4, speed: 2.4 };
const PHOTO = 1023; // the café photo's width; my elbow is this far across it
const ELBOW = 118; // my right shoulder, where the drawing arm is driven from


// Pops, sits ajar for a beat, then rises like it's on gas struts: slow to start, slow
// to stop.
const swing = (seconds: number, { open, after, speed }: typeof WHITE) => {
  const ajar = 4;
  const u = (seconds - after) * speed;
  if (u < 0) return ajar * clamp((seconds - after + 0.5) / 0.12);
  return ajar + (open - ajar) * (1 - (1 + u) * Math.exp(-u));
};

// Let go of: the struts hold it back, then it drops the last bit, hits, and bounces.
const EASE_DOWN = 1.25;
const DROP = 0.26;
const fall = (seconds: number, from: number) => {
  const held = 13;
  if (seconds <= 0) return from;
  if (seconds < EASE_DOWN) {
    // Leaves gently and is still moving when the struts give out
    const u = seconds / EASE_DOWN;
    return from + (held - from) * (u * u * (2.2 - 1.2 * u));
  }
  const t = (seconds - EASE_DOWN) / DROP;
  if (t < 1) return held * (1 - 0.45 * t - 0.55 * t * t);
  const b = (seconds - EASE_DOWN - DROP) / 0.17;
  if (b < 1) return 1.9 * 4 * b * (1 - b);
  const c = (b - 1) / 0.62;
  return c < 1 ? 0.55 * 4 * c * (1 - c) : 0;
};
const HIT = EASE_DOWN + DROP;
const SETTLED = HIT + 0.3;
// The first-visit intro. Seconds, except the flutter's [milliseconds, latch angle] steps.
const INTRO = {
  seen: "hood-intro-seen", // set the first time you land, so coming back from a case study doesn't replay it
  after: 0.9 * 1000, // once the hero has opened up
  white: { ...WHITE, after: 0.1, speed: 5 }, // it swings up quickly...
  gray: { ...GRAY, after: 0.45, speed: 5 },
  show: 2.6, // ...stays open this long so you see what's under it, then drops
  nudge: 14 * 1000, // the latch flutters again if you still haven't opened it
  flutter: [[0, 88], [170, 24], [330, 72], [480, 30], [620, 56]] as [number, number][],
};

// Pull the handle and the page opens the way it's made: the white sheet, hinged on
// the line under the navigation, then the gray one beneath it, which comes to rest on
// the white. Underneath is the machinery that runs the hero, and it's connected: pick
// a drink, a pen and a drawing, shut the hood, and that's what I do.
export function Hood() {
  const [open, setOpen] = useState(false);
  const [chosen, setChosen] = useState({ pick: "surprise", pen: "pencil", drink: "espresso" });
  // The first latch I tried, kept to show it: /?latch=pull
  const latch = useSyncExternalStore(
    () => () => {},
    () => (new URLSearchParams(location.search).get("latch") === "pull" ? "pull" : "flap"),
    () => "flap" as const,
  );
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const white = useRef<HTMLDivElement>(null);
  const under = useRef<HTMLDivElement>(null);
  const paddle = useRef<HTMLSpanElement>(null);
  const pulled = useRef({ from: 0, by: 0, moved: false });
  const bay = useRef<ReturnType<typeof createBay>>(null);
  const bayKey = useRef("");
  const building = useRef<Promise<unknown> | null>(null);
  const picked = useRef<(p: BayPick) => void>(() => {});
  const quick = useRef(false);
  const byKeys = useRef(false); // shut from the keyboard, so focus goes back to the handle
  const intro = useRef(false); // this opening is the first-visit show
  const flutter = useRef(() => {});

  const router = useRouter();
  const choose = (kind: string, id: string) => {
    if (kind === "lid") setOpen(false);
    else if (kind === "manual") router.push("/system");
    else if (kind === "sip") {
      engine.sip = true;
      bay.current?.sip();
    }
    else if (kind === "drink" || kind === "pen" || kind === "pick") setChosen((c) => {
      // Turning the valve or the dial steps to the next one
      const list = { drink: DRINKS, pen: PENS, pick: PICKS }[kind];
      const next = id || list[(list.findIndex((p) => p.id === c[kind]) + 1) % list.length].id;
      return { ...c, [kind]: next };
    });
  };

  useEffect(() => {
    picked.current = (pick: BayPick) => choose(pick.kind, pick.id);
  });

  // The machinery is built when your pointer heads for the handle, so pulling it opens
  // the hood straight away. Its graphics are prepared in the background so the page
  // never freezes. It's kept between openings, and only rebuilt if the page has
  // changed size.
  const prepare = () => {
    const hero = document.querySelector<HTMLElement>(".hero");
    const box = hero?.querySelector<HTMLElement>(".hero-design");
    const photo = hero?.querySelector<HTMLElement>(".hero-cafe");
    const art = canvas.current;
    if (!hero || !box || !photo || !art) return building.current ?? Promise.resolve();
    const b = box.getBoundingClientRect();
    const p = photo.getBoundingClientRect();
    const lap = lapFor(b.left);
    const layout = {
      width: document.documentElement.clientWidth, height: innerHeight, nav: navEnd(), lap, foot: b.bottom + land(), lens: LENS, camera: CAMERA,
      box: { left: b.left - lap, top: b.top - lap, width: b.width + lap * 2, height: b.height + lap * 2, radius: 20 + lap },
      elbow: p.left - b.left + lap + (ELBOW / PHOTO) * p.width,
      iris: p.left - b.left + lap + (IRIS.x / PHOTO) * p.width,
      photo: { left: p.left - b.left + lap, top: p.top - b.top + lap, scale: p.width / PHOTO },
    };
    const key = JSON.stringify(layout, (_, v) => (typeof v === "number" ? Math.round(v) : v));
    if (bay.current && bayKey.current === key) return Promise.resolve();
    if (building.current && bayKey.current === key) return building.current;
    bayKey.current = key;
    building.current = import("@/lib/engine-bay").then(({ createBay }) => {
      if (bayKey.current !== key) return;
      const styles = getComputedStyle(document.documentElement);
      bay.current?.dispose();
      bay.current = createBay(art, { ...layout, color: (t) => styles.getPropertyValue(t).trim() }, (pick) => picked.current(pick));
      bay.current.choose({ pick: engine.pick, pen: engine.pen, drink: engine.drink });
      return bay.current.warm();
    }).finally(() => { building.current = null; });
    return building.current;
  };

  useEffect(() => {
    // Download the 3D code once the page has loaded, without building anything, so a
    // slow connection isn't what you wait on when you pull the handle
    const fetchLater = () => setTimeout(() => void import("@/lib/engine-bay"), 2000);
    if (document.readyState === "complete") fetchLater();
    else addEventListener("load", fetchLater, { once: true });
    return () => removeEventListener("load", fetchLater);
  }, []);

  useEffect(() => {
    // Start building when the pointer comes near the handle
    const near = (e: PointerEvent) => {
      const handle = document.querySelector(".hood-pull")?.getBoundingClientRect();
      if (!handle || !handle.width) return;
      const dx = Math.max(handle.left - e.clientX, 0, e.clientX - handle.right);
      const dy = Math.max(handle.top - e.clientY, 0, e.clientY - handle.bottom);
      if (Math.hypot(dx, dy) < 260) {
        removeEventListener("pointermove", near);
        void prepare();
      }
    };
    addEventListener("pointermove", near, { passive: true });
    return () => {
      removeEventListener("pointermove", near);
      bay.current?.dispose();
      bay.current = null;
    };
  }, []);

  useEffect(() => {
    const hero = under.current?.closest<HTMLElement>(".hero");
    if (!hero) return;
    // Set before anything moves.
    // Again whenever the layout changes size. Moving or scaling it on screen doesn't count.
    const measure = () => {
      hero.style.setProperty("--hood-land", `${land()}px`);
      // The latch lines up with the cutout's right edge, wherever the cutout sits
      const box = hero.querySelector<HTMLElement>(".hero-design");
      const pull = hero.querySelector<HTMLElement>(".hood-pull");
      const frame = pull?.offsetParent;
      if (box && frame) hero.style.setProperty("--hood-right", `${frame.getBoundingClientRect().right - box.getBoundingClientRect().right}px`);
    };
    measure();
    const watch = new ResizeObserver(measure);
    [hero, hero.querySelector(".hero-design")].forEach((el) => el && watch.observe(el));
    return () => watch.disconnect();
  }, []);

  // The first time you land on the home page in a visit, the hood is open when you arrive: it swings up to show the
  // machinery for a moment, drops shut with its thud, and the latch flutters. Easy to
  // scroll past a handle; hard to miss the page closing itself. Only at the top of the
  // page, only where the hood can be opened, and never if you've asked for less motion. If you
  // still haven't opened it a while later, the latch flutters once more.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Off for recording the page (?intro=off) and for automated tests, which would
    // otherwise have to wait out the show on every page (?intro=on brings it back)
    const ask = new URLSearchParams(location.search).get("intro");
    if (ask === "off" || (navigator.webdriver && ask !== "on")) return;
    const handle = document.querySelector<HTMLElement>(".hood-pull");
    if (!handle || !handle.offsetParent) return;
    const timers: number[] = [];
    flutter.current = () => {
      const flap = paddle.current;
      if (!flap || engine.open) return;
      flap.style.animation = "none";
      INTRO.flutter.forEach(([at, pull]) => timers.push(window.setTimeout(() => flap.style.setProperty("--pull", String(pull)), at)));
      timers.push(window.setTimeout(() => { flap.style.removeProperty("--pull"); flap.style.animation = ""; }, INTRO.flutter.at(-1)![0] + 260));
    };
    timers.push(window.setTimeout(() => {
      // Storage can be blocked; then it just plays
      try {
        if (sessionStorage.getItem(INTRO.seen)) return;
        sessionStorage.setItem(INTRO.seen, "1");
      } catch {}
      if (scrollY > 40 || engine.open) return;
      // Built first, so it opens onto the machinery, not an empty bay
      void prepare()?.then(() => {
        if (scrollY > 40 || engine.open) return;
        intro.current = true;
        setOpen(true);
      });
    }, INTRO.after));
    timers.push(window.setTimeout(() => { if (scrollY < 200) flutter.current(); }, INTRO.nudge));
    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    Object.assign(engine, chosen);
    dispatchEvent(new Event(PEN_CHOSEN));
    const hero = document.querySelector(".hero-design");
    hero?.setAttribute("data-pen", chosen.pen);
    hero?.setAttribute("data-drink", chosen.drink);
    bay.current?.choose(chosen);
  }, [chosen]);

  useEffect(() => {
    if (!open) return;
    const track = document.querySelector<HTMLElement>("[data-hero-track]");
    const pin = track?.querySelector<HTMLElement>(".hero-pin");
    const nav = document.querySelector<HTMLElement>("nav");
    const hero = document.querySelector<HTMLElement>(".hero");
    const box = hero?.querySelector<HTMLElement>(".hero-design");
    const photo = hero?.querySelector<HTMLElement>(".hero-cafe");
    const [top, floor, view, art] = [white.current, under.current, stage.current, canvas.current];
    if (!track || !pin || !nav || !hero || !box || !photo || !top || !floor || !view || !art) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let gone = false;
    let frame = 0;
    const rest = [...pin.children].filter((c): c is HTMLElement => c !== hero).concat(box, nav);
    rest.forEach((c) => { c.inert = true; });
    track.classList.add("hood");
    engine.open = true;

    // The 3D is a clear layer over the whole window, so the navigation shows through it but
    // can't be clicked. A click on a link, with no machinery in front, goes to the link.
    const linkAt = (e: MouseEvent) => {
      if (bay.current?.over(e)) return;
      return [...nav.querySelectorAll("a")].find((a) => {
        const r = a.getBoundingClientRect();
        return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      });
    };
    const follow = (e: MouseEvent) => linkAt(e)?.click();
    const point = (e: MouseEvent) => { if (linkAt(e)) art.style.cursor = "pointer"; };
    art.addEventListener("click", follow);
    art.addEventListener("pointermove", point);

    // Everything is measured shut, then placed in the hero's own space.
    const base = box.style.transform;
    const h = hero.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    const p = photo.getBoundingClientRect();
    const wide = document.documentElement.clientWidth;
    const size = (part: HTMLElement, y: number, tall: number) => {
      part.style.left = `${-h.left}px`;
      part.style.top = `${y - h.top}px`;
      part.style.width = `${wide}px`;
      part.style.height = `${tall}px`;
    };
    const foot = b.bottom + land();
    const both = getComputedStyle(document.documentElement).getPropertyValue("--hood-sheets").trim() === "both";
    const hinge = navEnd();
    const lap = lapFor(b.left);
    const tall = foot - hinge;
    size(top, hinge, tall);
    size(floor, hinge, tall);
    hero.style.setProperty("--hood-lap", `${lap}px`);
    size(view, 0, innerHeight);
    // The button is at the bottom, in the middle; the bay keeps that spot clear (see "lift"
    // in engine-bay.ts). A phone's bay is too full for that, so there it goes in the gap
    // between the panel and the drinks, still in the middle.
    const inside = innerWidth < 768;
    view.classList.toggle("shut-inside", inside);
    // 24px up from the bay's near edge, or from the window's if that comes first
    view.style.setProperty("--shut-bottom", `${Math.max(24, innerHeight - (b.bottom + lap + CAMERA) + 24)}px`);
    const [x0, y0, x1, y1, r] = [b.left, b.top - hinge, b.right, b.bottom - hinge, 20];
    const hole = `M${x0 + r} ${y0}H${x1 - r}a${r} ${r} 0 0 1 ${r} ${r}V${y1 - r}a${r} ${r} 0 0 1 ${-r} ${r}H${x0 + r}a${r} ${r} 0 0 1 ${-r} ${-r}V${y0 + r}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
    top.style.clipPath = `path(evenodd, "M0 0H${wide}V${tall}H0Z${hole}")`;

    // Past edge-on, you're looking at the bottom of it.
    const flap = (part: HTMLElement, y: number, degrees: number, before = "", above = 0) => {
      const c = innerHeight / 2 - y;
      const flipped = c > 0 && degrees > (Math.atan(LENS / c) * 180) / Math.PI;
      part.style.transformOrigin = `50% ${-above}px`;
      part.style.transform = `${before} translateY(${c}px) perspective(${LENS}px) translateY(${-c}px) rotateX(${degrees}deg)`;
      part.style.visibility = flipped ? "hidden" : "";
      return flipped;
    };
    // Standing open, the gray sheet's far edge comes toward you and looks taller. It stops
    // where that edge is just under the navigation, so it never cuts across the links.
    const far = b.height + lap * 2;
    const down = innerHeight / 2 - (b.top - lap + CAMERA);
    const lean = ((hinge + 6 - innerHeight / 2) * (LENS - far)) / LENS + down;
    const grayOpen = Math.min(GRAY.open, Math.max(87, (Math.acos(Math.max(-1, Math.min(1, lean / far))) * 180) / Math.PI));
    let pose: BayPose = { white: 0, gray: 0, camera: 0, whiteFlipped: false, grayFlipped: false };
    const lift = (w: number, g: number, camera: number) => {
      // The page steps back so you can see in; the navigation stays where it is
      track.style.translate = `0 ${camera}px`;
      view.style.translate = `0 ${-camera}px`;
      pose = {
        white: w, gray: g, camera,
        whiteFlipped: flap(top, hinge + camera, w),
        grayFlipped: flap(box, b.top - lap + camera, g, base, lap),
      };
      // Tipped away from the light, they darken. It's a layer of shade fading in, not a
      // filter: a filter redraws the whole sheet every frame, which a phone can't keep up with.
      top.style.setProperty("--shade", String(0.2 * Math.sin((Math.min(w, 90) * Math.PI) / 180)));
      box.style.setProperty("--shade", String(0.24 * Math.sin((clamp(g / 90) * Math.PI) / 2)));
      view.classList.toggle("over", g <= 0);
      view.classList.toggle("open", g > grayOpen * 0.93);
      const t = performance.now() / 1000;
      bay.current?.render(pose, t);
      const spots = bay.current?.where() ?? {};
      // However tall the browser's bars leave the window, it stays on screen
      if (inside && spots.shut) {
        view.style.setProperty("--shut-top", `${Math.min(spots.shut.y, innerHeight - 40)}px`);
      }
      view.querySelectorAll<HTMLElement>("[data-at]").forEach((el) => {
        const spot = spots[el.dataset.at!];
        if (!spot) return;
        el.style.transform = `translate(${spot.x}px, ${spot.y}px)`;
        // The words are a layer above the 3D, so each one goes as the hood's edge crosses it
        el.style.visibility = g < 90 && spot.y < (spots["lid-edge"]?.y ?? 0) + 6 ? "hidden" : "";
      });
    };
    lift(0, 0, 0);

    // Start scrolling and the hood just shuts, at once, so the page scrolls as normal.
    // A trackpad keeps sending scroll for a moment after your fingers lift, so that
    // tail, and the odd brush of the trackpad, don't count: only a real scroll after
    // it has opened does.
    const opened = performance.now();
    let scrolled = 0;
    const leave = () => {
      quick.current = true;
      setOpen(false);
    };
    const wheel = (e: WheelEvent) => {
      if (performance.now() - opened < 1200) return;
      scrolled += Math.abs(e.deltaY);
      if (scrolled > 80) leave();
    };
    let touchedAt = 0;
    const touchStart = (e: TouchEvent) => { touchedAt = e.touches[0]?.clientY ?? 0; };
    const touchMove = (e: TouchEvent) => {
      if (Math.abs((e.touches[0]?.clientY ?? 0) - touchedAt) > 40) leave();
    };
    const keys = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        byKeys.current = true;
        setOpen(false);
      }
      else if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "End", "Home"].includes(e.key)) leave();
    };
    quick.current = byKeys.current = false;
    addEventListener("keydown", keys);
    addEventListener("wheel", wheel, { passive: true });
    addEventListener("touchstart", touchStart, { passive: true });
    addEventListener("touchmove", touchMove, { passive: true });
    // The bay is laid out for this window. If the window changes size (minimising and
    // coming back can do it), shut the hood rather than show it squashed. A phone's
    // address bar sliding a little doesn't count.
    const [wide0, tall0] = [innerWidth, innerHeight];
    const resized = () => { if (innerWidth !== wide0 || Math.abs(innerHeight - tall0) > 80) leave(); };
    addEventListener("resize", resized);

    // The sheets start moving at once. The machinery's almost always built already; if
    // not, it's finished while the white sheet is still lifting.
    // The hood pops and sits ajar straight away. It only lifts once the machinery under
    // it is ready, so on a slow connection you never see an empty bay; the clock just
    // waits at "ajar" until it is.
    let failed = false;
    prepare().catch(() => { failed = true; });
    let then = performance.now();
    let s = 0;
    let waited = 0;
    let closing = false;
    const step = (t: number) => {
      const dt = (t - then) / 1000;
      then = t;
      if (failed) return setOpen(false); // no 3D here: just shut it again
      const hold = (intro.current ? INTRO.white : WHITE).after - 0.05;
      // Built, and either its graphics are ready or it's had a moment to get there
      const ready = !!bay.current && (!building.current || waited > 1.5);
      if (s + dt >= hold && !ready) waited += dt;
      s = ready || s + dt < hold ? s + dt : Math.max(s, hold);
      const w = intro.current ? INTRO.white : WHITE;
      const gray = { ...(intro.current ? INTRO.gray : GRAY), open: grayOpen, ...(both ? {} : { after: w.after }) };
      if (still) lift(both ? w.open : 0, gray.open, CAMERA);
      else lift(both ? swing(s, w) : 0, s > gray.after - 0.5 ? swing(s, gray) : 0, CAMERA * ease((s - w.after) / (intro.current ? 1 : 3)));
      if (intro.current && s > gray.after + INTRO.show && !closing) {
        closing = true;
        setOpen(false);
      }
      engine.arm = (bay.current?.turn() ?? 0) * 8;
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);

    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      removeEventListener("keydown", keys);
      removeEventListener("wheel", wheel);
      removeEventListener("touchstart", touchStart);
      removeEventListener("touchmove", touchMove);
      removeEventListener("resize", resized);
      art.removeEventListener("click", follow);
      art.removeEventListener("pointermove", point);
      engine.arm = 0;
      // Gray down, then white. Each one shakes the page a little when it hits.
      const from = pose;
      const start = performance.now();
      const second = from.white > 0 ? SETTLED + 0.1 : 0;
      view.classList.add("shutting");
      const shut = (t: number) => {
        const k = still || quick.current ? 9 : (t - start) / 1000;
        const shake = [HIT, second + HIT].reduce((sum, hit) => sum + (k > hit ? 5 * Math.exp(-(k - hit) * 14) * Math.cos((k - hit) * 70) : 0), 0);
        lift(from.white > 0 ? fall(k - second, from.white) : 0, fall(k, from.gray), from.camera * (1 - ease((k - second) / (HIT + 0.1))) + shake);
        if (k < second + SETTLED + 0.15) {
          requestAnimationFrame(shut);
          return;
        }
        view.classList.remove("shutting");
        engine.open = false;
        engine.ideas = 1; // draw whatever the dial's on
        box.style.removeProperty("--shade");
        top.style.removeProperty("--shade");
        box.style.transform = base;
        box.style.transformOrigin = box.style.visibility = top.style.transform = top.style.visibility = "";
        track.style.translate = nav.style.translate = view.style.translate = "";
        track.classList.remove("hood");
        rest.forEach((c) => { c.inert = false; });
        // Only from the keyboard: after a click, a space bar meant to scroll would open it again
        if (byKeys.current) hero.querySelector<HTMLElement>(".hood-pull")?.focus({ preventScroll: true });
        if (intro.current) {
          intro.current = false;
          flutter.current();
        }
      };
      requestAnimationFrame(shut);
    };
  }, [open]);

  const pop = () => {
    if (open) return;
    if (scrollY > 4) {
      scrollTo({ top: 0, behavior: "smooth" });
      setTimeout(() => setOpen(true), 600);
    } else setOpen(true);
  };
  const bend = (degrees: number | null) => {
    if (degrees === null) paddle.current?.style.removeProperty("--pull");
    else paddle.current?.style.setProperty("--pull", String(degrees));
  };
  const pull = {
    // In case it isn't built yet. Never while it's open: the page is zoomed then, and
    // measuring it would rebuild the bay at the wrong size.
    onPointerEnter: () => { if (!engine.open) void prepare(); },
    onFocus: () => { if (!engine.open) void prepare(); },
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      pulled.current = { from: e.clientY, by: 0, moved: false };
      bend(38);
    },
    onPointerMove: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
      const by = Math.abs(e.clientY - pulled.current.from);
      pulled.current.by = by;
      if (by > 6) pulled.current.moved = true;
      bend(Math.min(70, 38 + by * 0.8));
    },
    // Dragged but not far enough: springs back, nothing opens.
    onClick: () => {
      const { moved, by } = pulled.current;
      pulled.current.moved = false;
      if (moved && by < 24) return bend(null);
      bend(70);
      setTimeout(() => { bend(null); pop(); }, 280);
    },
    onPointerCancel: () => bend(null),
  };

  const group = (kind: "drink" | "pen" | "pick", label: string, items: { id: string; name: string }[]) => (
    <div role="radiogroup" aria-label={label}>
      {items.map(({ id, name }) => (
        <button key={id} type="button" role="radio" aria-checked={chosen[kind] === id} data-at={`${kind}-${id}`} className="hood-label text-small" onClick={() => choose(kind, id)}>
          <span>{name}</span>
        </button>
      ))}
    </div>
  );

  return (
    <>
      <div ref={under} aria-hidden="true" className="hood-under" />
      <div ref={stage} inert={!open} className="hood-stage">
        <canvas ref={canvas} aria-hidden="true" />
        <span data-at="title-pen" className="hood-title">Pen</span>
        <span data-at="title-pick" className="hood-title">Drawing</span>
        <span data-at="title-drink" className="hood-title">Drink</span>
        <button type="button" data-at="sip" className="hood-label text-small" onClick={() => choose("sip", "")}><span>Lift cup</span></button>
        {group("drink", "What should I drink?", DRINKS)}
        {group("pen", "What should I draw with?", PENS)}
        {group("pick", "What should I draw?", PICKS)}
        <Link href="/system" data-at="manual" className="hood-manual"><span>Owner’s manual: how this page is made</span></Link>
        <button type="button" className="hood-shut text-small" onClick={(e) => { byKeys.current = e.detail === 0; setOpen(false); }}>Shut the hood and watch</button>
      </div>
      <div ref={white} aria-hidden="true" className="hood-white" />

      <div aria-hidden="true" className="hood-break" />
      <HoodHandle open={open} paddle={paddle} kind={latch} className="hood-pull" {...pull} />
    </>
  );
}
