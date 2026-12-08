"use client";

import { useEffect, useRef, useState } from "react";
import { engine, PICKS } from "@/lib/engine";
import { clamp, ease, wobble } from "@/lib/motion";
import { Blocks } from "./word-toys";

const NAV = 72;
const BREAK = 14; // from the gray to the line where the white ends
const CAMERA = 150; // how far you step back to look in
const LENS = 1600;
// Degrees. The gray opens a little less, so it ends up leaning on the white.
const WHITE = { open: 108, after: 0.7, speed: 2 };
const GRAY = { open: 100, after: 3.4, speed: 2.6 };
const TAU = Math.PI * 2;
const TOOTH = 8; // pitch radius is TOOTH * teeth / 2

interface Gear {
  teeth: number;
  x: number;
  y: number;
  from?: number; // the gear that turns it
  holes?: number;
}

// Left to right off the big one in the middle. Positions are worked out from the
// tooth counts, so every pair really meshes.
const GEARS: Gear[] = [{ teeth: 36, x: 720, y: 370 }];
const mesh = (from: number, teeth: number, degrees: number, holes = 0) => {
  const a = (degrees * Math.PI) / 180;
  const far = (TOOTH * (GEARS[from].teeth + teeth)) / 2;
  return GEARS.push({ teeth, holes, from, x: GEARS[from].x + Math.cos(a) * far, y: GEARS[from].y + Math.sin(a) * far }) - 1;
};
const IDLER = mesh(0, 18, 200, 3);
const TYPE = mesh(IDLER, 24, 165);
const CRANK = mesh(TYPE, 14, 200);
const PUMP = mesh(0, 18, -20);
const BELT = mesh(PUMP, 24, 15, 5);
const RINGS = mesh(BELT, 14, -20);

const n2 = (v: number) => v.toFixed(2);

function gearPath({ teeth, holes = 0 }: Gear) {
  const r = (TOOTH * teeth) / 2;
  const p = TAU / teeth;
  const at = (radius: number, a: number) => `${n2(radius * Math.cos(a))} ${n2(radius * Math.sin(a))}`;
  const rim = Array.from({ length: teeth }, (_, i) =>
    [[r - 9, -0.33], [r + 7, -0.14], [r + 7, 0.14], [r - 9, 0.33]].map(([radius, o]) => at(radius, (i + o) * p)).join("L"),
  ).join("L");
  const circle = (x: number, y: number, c: number) => `M${n2(x - c)} ${n2(y)}a${c} ${c} 0 1 0 ${c * 2} 0a${c} ${c} 0 1 0 ${-c * 2} 0Z`;
  const cut = Array.from({ length: holes }, (_, i) => circle(r * 0.52 * Math.cos((i / holes) * TAU), r * 0.52 * Math.sin((i / holes) * TAU), r * 0.18));
  return `M${rim}Z${cut.join("")}${circle(0, 0, 6)}`;
}

// Where each gear is when the big one has turned this far.
function angles(turn: number) {
  const out = [turn];
  GEARS.forEach((g, i) => {
    if (g.from === undefined) return;
    const d = GEARS[g.from];
    const a = Math.atan2(g.y - d.y, g.x - d.x);
    out[i] = -(d.teeth / g.teeth) * (out[g.from] - a) + a + Math.PI + Math.PI / g.teeth;
  });
  return out;
}

const FACES = ["playfair-display", "bebas-neue", "pacifico", "monoton", "special-elite", "permanent-marker", "silkscreen", "unifrakturcook"];
const IDEAS = ["strap", "bio", "frame", "wireframe"];
const STEP = 170; // between ideas on the belt
const RACK = GEARS[BELT].y + (TOOTH * GEARS[BELT].teeth) / 2;
const PITCH = Math.PI * TOOTH;
const RACK_PATH = `M900 ${RACK + 22}${Array.from({ length: 30 }, (_, i) => {
  const x = GEARS[BELT].x + (i - 8) * PITCH;
  return `L${n2(x + PITCH * 0.17)} ${RACK + 9}L${n2(x + PITCH * 0.36)} ${RACK - 7}L${n2(x + PITCH * 0.64)} ${RACK - 7}L${n2(x + PITCH * 0.83)} ${RACK + 9}`;
}).join("")}L1640 ${RACK + 22}Z`;
const RING = `M${Array.from({ length: 90 }, (_, j) => {
  const q = (j / 90) * TAU;
  return `${n2(Math.cos(q) * wobble(q) * 100)} ${n2(Math.sin(q) * wobble(q) * 100)}`;
}).join("L")}Z`;
const PRESS = 1060; // where the mold slams shut
const ELBOW = { x: 84, y: 520 };

// Pops, sits ajar for a beat, then rises like it's on gas struts: slow to start, slow
// to stop.
const swing = (seconds: number, { open, after, speed }: typeof WHITE) => {
  const ajar = 4;
  const u = (seconds - after) * speed;
  if (u < 0) return ajar * clamp((seconds - after + 0.5) / 0.12);
  return ajar + (open - ajar) * (1 - (1 + u) * Math.exp(-u));
};

// Pull the handle and the page opens the way it's made: the white sheet, hinged on
// the line under the navigation, then the gray one beneath it, which comes to rest on
// the white. Underneath are the gears that run the hero, and they're connected.
export function Hood() {
  const [open, setOpen] = useState(false);
  const bay = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const white = useRef<HTMLDivElement>(null);
  const gray = useRef<HTMLDivElement>(null);
  const paddle = useRef<HTMLSpanElement>(null);
  const pulled = useRef({ from: 0, by: 0, moved: false });
  const [pick, setPick] = useState(engine.pick);

  useEffect(() => {
    if (!open) return;
    const track = document.querySelector<HTMLElement>("[data-hero-track]");
    const pin = track?.querySelector<HTMLElement>(".hero-pin");
    const nav = document.querySelector<HTMLElement>("nav");
    const hero = document.querySelector<HTMLElement>(".hero");
    const box = hero?.querySelector<HTMLElement>(".hero-design");
    const el = bay.current;
    const art = svg.current;
    const top = white.current;
    const under = gray.current;
    if (!track || !pin || !nav || !hero || !box || !el || !art || !top || !under) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const part = <T extends Element>(name: string) => [...art.querySelectorAll<T>(`[data-part="${name}"]`)];
    const gears = part<SVGGElement>("gear");
    const [rod] = part("rod");
    const [arm] = part("arm");
    const [piston] = part("piston");
    const [cup] = part("cup");
    const [coffee] = part("coffee");
    const [rack] = part("rack");
    const ideas = part("idea");
    const molds = part("mold");
    const rings = part("ring");
    const pistons = [...el.querySelectorAll<HTMLElement>(".hood-piston")];

    const rest = [...pin.children].filter((c): c is HTMLElement => c !== hero).concat(box, nav);
    rest.forEach((c) => { c.inert = true; });
    track.classList.add("hood");

    // Everything is measured shut, then placed in the hero's own space.
    const base = box.style.transform;
    const h = hero.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    const size = (part: HTMLElement, x: number, y: number, w: number, tall: number) => {
      part.style.left = `${x - h.left}px`;
      part.style.top = `${y - h.top}px`;
      part.style.width = `${w}px`;
      part.style.height = `${tall}px`;
    };
    const wide = document.documentElement.clientWidth;
    const tall = b.bottom + BREAK - NAV;
    size(top, 0, NAV, wide, tall);
    size(under, 0, NAV, wide, tall);
    size(el, b.left, b.top, b.width, b.height);
    el.style.setProperty("--seen", `${Math.min(b.height, innerHeight - b.top - CAMERA)}px`);
    const [x0, y0, x1, y1, r] = [b.left, b.top - NAV, b.right, b.bottom - NAV, 20];
    const window = `M${x0 + r} ${y0}H${x1 - r}a${r} ${r} 0 0 1 ${r} ${r}V${y1 - r}a${r} ${r} 0 0 1 ${-r} ${r}H${x0 + r}a${r} ${r} 0 0 1 ${-r} ${-r}V${y0 + r}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
    top.style.clipPath = `path(evenodd, "M0 0H${wide}V${tall}H0Z${window}")`;

    let pose = { white: 0, gray: 0, camera: 0 };
    const flap = (part: HTMLElement, hinge: number, degrees: number, before = "") => {
      const c = innerHeight / 2 - hinge;
      part.style.transformOrigin = "50% 0";
      part.style.transform = `${before} translateY(${c}px) perspective(${LENS}px) translateY(${-c}px) rotateX(${degrees}deg)`;
      // Past edge-on, you're looking at the bottom of it.
      const flipped = c > 0 && degrees > (Math.atan(LENS / c) * 180) / Math.PI;
      part.classList.toggle("flipped", flipped);
    };
    const lift = (w: number, g: number, camera: number) => {
      pose = { white: w, gray: g, camera };
      track.style.translate = nav.style.translate = `0 ${camera}px`;
      flap(top, NAV + camera, w);
      flap(box, b.top + camera, g, base);
    };

    // Turn
    let speed = 0;
    let holding = false;
    let turned = engine.turn;
    const center = () => {
      const p = new DOMPoint(GEARS[0].x, GEARS[0].y).matrixTransform(art.getScreenCTM()!);
      return p;
    };
    let last = 0;
    const down = (e: PointerEvent) => {
      holding = true;
      speed = 0;
      gears[0].setPointerCapture(e.pointerId);
      const c = center();
      last = Math.atan2(e.clientY - c.y, e.clientX - c.x);
    };
    const move = (e: PointerEvent) => {
      if (!holding) return;
      const c = center();
      const a = Math.atan2(e.clientY - c.y, e.clientX - c.x);
      const d = Math.atan2(Math.sin(a - last), Math.cos(a - last));
      last = a;
      engine.turn += d;
      speed = speed * 0.6 + d * 60 * 0.4;
    };
    const up = () => { holding = false; };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      speed = Math.max(-9, Math.min(9, speed - (e.deltaY || e.deltaX) * 0.006));
    };
    const keys = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        speed += e.key === "ArrowDown" ? -1 : 1;
      }
    };
    gears[0].addEventListener("pointerdown", down);
    gears[0].addEventListener("pointermove", move);
    gears[0].addEventListener("pointerup", up);
    gears[0].addEventListener("pointercancel", up);
    addEventListener("wheel", wheel, { passive: false });
    addEventListener("keydown", keys);
    const shutNow = () => setOpen(false);
    addEventListener("resize", shutNow);

    const draw = () => {
      const a = angles(engine.turn);
      gears.forEach((g, i) => g.setAttribute("transform", `rotate(${n2((a[i] * 180) / Math.PI)})`));

      // Crank, rod, arm
      const c = GEARS[CRANK];
      const pin = { x: c.x + 24 * Math.cos(a[CRANK]), y: c.y + 24 * Math.sin(a[CRANK]) };
      const reach = 150;
      const swing = Math.asin(Math.max(-0.9, Math.min(0.9, (pin.y - c.y) / reach)));
      rod.setAttribute("d", `M${n2(pin.x)} ${n2(pin.y)}L${n2(ELBOW.x + reach * Math.cos(swing))} ${n2(ELBOW.y + reach * Math.sin(swing))}`);
      arm.setAttribute("transform", `translate(${ELBOW.x} ${ELBOW.y}) rotate(${n2((swing * 180) / Math.PI)})`);
      engine.arm = ((swing * 180) / Math.PI) * 0.4;

      // Coffee pump
      const p = GEARS[PUMP];
      const px = p.x + 42 * Math.cos(a[PUMP]);
      const py = p.y + 42 * Math.sin(a[PUMP]);
      const cy = p.y + Math.sin(a[PUMP]) * 42 + 190;
      piston.setAttribute("d", `M${n2(px)} ${n2(py)}L${n2(p.x)} ${n2(cy)}`);
      cup.setAttribute("transform", `translate(${p.x - 45} ${n2(cy)})`);
      const level = (Math.sin(a[PUMP]) + 1) / 2;
      coffee.setAttribute("rx", n2(13 + 23 * Math.sqrt(level)));
      coffee.setAttribute("ry", n2(5 + 19 * level));
      coffee.setAttribute("cy", n2(58 - 19 * level));

      // Belt
      const slid = -a[BELT] * ((TOOTH * GEARS[BELT].teeth) / 2);
      rack.setAttribute("transform", `translate(${n2(((slid % PITCH) + PITCH) % PITCH)} 0)`);
      let shut = 0;
      ideas.forEach((idea, i) => {
        const lap = STEP * IDEAS.length;
        const x = ((((slid + i * STEP) % lap) + lap) % lap) + 900;
        // Nothing exists until the mold has closed on it.
        (idea as SVGElement).style.opacity = x >= PRESS ? "1" : "0";
        shut = Math.max(shut, 1 - clamp((Math.abs(x - PRESS) - 10) / 24));
        idea.setAttribute("transform", `translate(${n2(x)} ${RACK + 16})`);
      });

      molds[0].setAttribute("transform", `translate(0 ${n2((shut - 1) * 52)})`);
      molds[1].setAttribute("transform", `translate(0 ${n2((1 - shut) * 52)})`);

      // Rings
      rings.forEach((ring, i) => {
        const u = ((((i / rings.length - engine.turn / TAU) % 1) + 1) % 1);
        ring.setAttribute("transform", `translate(${n2(GEARS[RINGS].x)} ${n2(GEARS[RINGS].y)}) scale(${n2(0.55 + u * 1.3)})`);
        (ring as SVGElement).style.opacity = n2(clamp(u * 8) * (1 - u));
      });

      pistons.forEach((letter, i) => {
        letter.style.transform = `translateY(${n2(Math.sin(engine.turn * 3 + (i * TAU) / 3) * 22)}%)`;
      });
    };

    let frame = 0;
    let then = 0;
    const began = performance.now();
    const step = (t: number) => {
      const dt = then ? Math.min(0.05, (t - then) / 1000) : 0;
      then = t;
      const s = (t - began) / 1000;
      if (still) lift(WHITE.open, GRAY.open, CAMERA);
      else lift(swing(s, WHITE), s > GRAY.after - 0.5 ? swing(s, GRAY) : 0, CAMERA * ease((s - WHITE.after) / 3));
      if (!holding) {
        const idle = still ? 0 : -0.3;
        speed += (idle - speed) * (1 - Math.exp(-dt * 1.2));
        engine.turn += speed * dt;
      }
      if (Math.abs(engine.turn - turned) > TAU) {
        turned = engine.turn;
        engine.ideas += 1;
      }
      draw();
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(frame);
      gears[0].removeEventListener("pointerdown", down);
      gears[0].removeEventListener("pointermove", move);
      gears[0].removeEventListener("pointerup", up);
      gears[0].removeEventListener("pointercancel", up);
      removeEventListener("wheel", wheel);
      removeEventListener("keydown", keys);
      removeEventListener("resize", shutNow);
      engine.arm = 0;
      engine.ideas = 1; // draw whatever the dial's on
      // Gray down, then white.
      const from = pose;
      const start = performance.now();
      const shut = (t: number) => {
        const k = still ? 1 : (t - start) / 1000;
        const down = (after: number) => 1 - clamp((k - after) / 0.6) ** 2.5;
        lift(from.white * down(0.5), from.gray * down(0), from.camera * (1 - ease(k / 1.1)));
        if (k < 1.15) {
          requestAnimationFrame(shut);
          return;
        }
        box.style.transform = base;
        box.style.transformOrigin = top.style.transform = track.style.translate = nav.style.translate = "";
        box.classList.remove("flipped");
        top.classList.remove("flipped");
        track.classList.remove("hood");
        rest.forEach((c) => { c.inert = false; });
      };
      requestAnimationFrame(shut);
    };
  }, [open]);

  const pop = () => {
    if (open) return;
    const go = () => setOpen(true);
    if (scrollY > 4) {
      scrollTo({ top: 0, behavior: "smooth" });
      setTimeout(go, 600);
    } else go();
  };
  const bend = (degrees: number) => paddle.current?.style.setProperty("--pull", String(degrees));
  const pull = {
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      pulled.current = { from: e.clientY, by: 0, moved: false };
      bend(10);
    },
    onPointerMove: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
      const by = Math.min(52, 10 + Math.abs(e.clientY - pulled.current.from) * 0.9);
      pulled.current.by = by;
      if (by > 16) pulled.current.moved = true;
      bend(by);
    },
    // Dragged but not far enough: springs back, nothing opens.
    onClick: () => {
      const { moved, by } = pulled.current;
      pulled.current.moved = false;
      if (moved && by < 34) return bend(0);
      bend(52);
      setTimeout(() => { bend(0); pop(); }, 260);
    },
    onPointerCancel: () => bend(0),
  };
  useEffect(() => { engine.pick = pick; }, [pick]);
  const at = PICKS.findIndex((p) => p.id === pick);

  return (
    <>
      <div ref={gray} aria-hidden="true" className="hood-gray" />
      <div ref={bay} inert={!open} className="hood-bay">
        <div className="hood-floor">
        <svg ref={svg} aria-hidden="true" viewBox="0 195 1440 465">
          {[0, 1, 2, 3].map((i) => <path key={i} data-part="ring" d={RING} className="hood-ring" />)}

          <g data-part="arm">
            <image href="/hero/desk/arm.webp" x={-34} y={-44} width={287} height={80} />
          </g>

          <svg x="985" y="0" width="455" height="700" viewBox="985 0 455 700">
            {IDEAS.map((src) => (
              <g key={src} data-part="idea">
                <path d="M0 0V24" className="hood-rod" />
                <g className="hood-paper">
                  <rect x="-58" y="22" width="116" height="104" rx="3" />
                  <image href={`/hero/desk/${src}.webp`} x="-40" y="28" width="92" height="92" />
                  <path d="M-58 22h12v104h-12z" className="hood-spine" />
                </g>
              </g>
            ))}
            <clipPath id="hood-press"><rect x="900" y={RACK + 20} width="600" height="400" /></clipPath>
            <g clipPath="url(#hood-press)">
              <g data-part="mold" className="hood-mold"><rect x={PRESS - 74} y={RACK + 18} width="148" height="66" rx="6" /></g>
              <g data-part="mold" className="hood-mold"><rect x={PRESS - 74} y={RACK + 84} width="148" height="66" rx="6" /></g>
            </g>
            <g className="hood-gear"><path data-part="rack" d={RACK_PATH} /></g>
          </svg>

          <g data-part="cup">
            <image href="/hero/desk/cup.webp" width={111} height={94} />
            <clipPath id="hood-cup"><ellipse cx="45.5" cy="35" rx="38" ry="27.5" /></clipPath>
            <ellipse data-part="coffee" cx="45.5" cy="50" rx="20" ry="10" clipPath="url(#hood-cup)" className="desk-coffee" />
          </g>

          {GEARS.map((g, i) => (
            <g key={i} transform={`translate(${n2(g.x)} ${n2(g.y)})`} className={i ? "hood-gear" : "hood-gear hood-drive"}>
              <g data-part="gear">
                <path d={gearPath(g)} fillRule="evenodd" />
                {i === TYPE && [..."designer"].map((c, j) => (
                  <text key={j} transform={`rotate(${j * 45}) translate(0 -50)`} textAnchor="middle" className="hood-type text-h2" style={{ fontFamily: `"designer-${FACES[j]}"` }}>{c}</text>
                ))}
                {i === 0 && <circle cx="0" cy="-98" r="20" className="hood-knob" />}
              </g>
              {i === 0 && <text textAnchor="middle" y="34" className="text-body">Spin me</text>}
            </g>
          ))}

          <path data-part="rod" className="hood-rod" />
          <path data-part="piston" className="hood-rod" />

          <g className="hood-label text-small">
            <text x="190" y="625">My drawing hand</text>
            <text x={GEARS[TYPE].x + 90} y="455" textAnchor="middle">“designer”</text>
            <text x="720" y="650" textAnchor="middle">“builds”</text>
            <text x={GEARS[PUMP].x} y="650" textAnchor="middle">Coffee pump</text>
            <text x="1290" y="650" textAnchor="middle">My first job: molding CD cases</text>
            <text x={GEARS[RINGS].x + 70} y="240">Rings</text>
          </g>
          <foreignObject x="540" y="525" width="360" height="110">
            <div className="hood-pistons text-h1"><Blocks pistons /></div>
          </foreignObject>
        </svg>
        <div className="hood-controls">
          <div role="radiogroup" aria-label="What should I draw?" className="hood-dial text-small">
            {PICKS.map((p, i) => (
              <button key={p.id} type="button" role="radio" aria-checked={p.id === pick} style={{ "--a": `${(i - 2) * 48}deg` } as React.CSSProperties} onClick={() => setPick(p.id)}>{p.name}</button>
            ))}
            <button type="button" tabIndex={-1} aria-hidden="true" className="hood-knob-dial" style={{ rotate: `${(at - 2) * 48}deg` }} onClick={() => setPick(PICKS[(at + 1) % PICKS.length].id)} />
          </div>
          <button type="button" className="hood-shut text-small" onClick={() => setOpen(false)}>
            {pick === "surprise" ? "Shut the hood" : "Shut the hood and watch me draw it"}
          </button>
        </div>
        </div>
      </div>
      <div ref={white} aria-hidden="true" className="hood-white" />

      <div aria-hidden="true" className="hood-break" />
      <button type="button" aria-label="Open the hood" aria-expanded={open} className="hood-pull" {...pull}>
        <span className="hood-well" />
        <span ref={paddle} className="hood-paddle">
          <svg viewBox="0 0 48 30" aria-hidden="true">
            <path d="M5 23H3.5V19Q3.5 16.5 6.5 16L14 15M14 15L19.5 8.5Q20.5 7.5 22 7.5H33Q35 7.5 36.5 9L42 15Q44.5 16 44.5 19V23H42M16 23H31M14 15H42M28 8V15" />
            <circle cx="10.5" cy="23" r="4" />
            <circle cx="36.5" cy="23" r="4" />
            <path d="M14 14L4 3.5" />
          </svg>
        </span>
        <span className="hood-pin left" />
        <span className="hood-pin right" />
      </button>
    </>
  );
}
