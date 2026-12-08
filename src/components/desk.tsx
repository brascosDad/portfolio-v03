"use client";

import { useEffect, useImperativeHandle, useRef } from "react";
import { doodle } from "@/lib/doodles";
import { engine } from "@/lib/engine";
import { clamp, ease, mix } from "@/lib/motion";
import { readToken } from "@/lib/tokens";

export interface DeskHandle {
  measure: () => void;
  draw: () => void;
  // How caffeinated I am, 0 to 1.
  buzz: () => number;
}

interface DeskProps {
  ref: React.Ref<DeskHandle>;
  figure: React.RefObject<HTMLDivElement | null>;
}

interface Paper {
  el: HTMLElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  turn: number;
  spin: number;
  lane: number;
  born: number;
  held: boolean;
  tossed: boolean;
  rush: boolean; // drawn on coffee: leaves fast, in any direction
}

// Everything on the photo is in the photo's own pixels.
const PHOTO = { w: 1023, h: 1100 };
const ELBOW = { x: 238, y: 822 };
const GRIP = { x: 700, y: 800 };
const CUP = { x: 944, y: 903 };
const PAGE = { x: 770, y: 805 };
const LIFT = -66; // degrees the forearm turns to reach my mouth
const SIP = { hop: 0.5, lift: 0.65, drink: 1.2, lower: 0.55, back: 0.5 };
const SIP_LENGTH = Object.values(SIP).reduce((a, b) => a + b);
const DRAW = 1.1; // seconds to draw one idea
const REST = 6; // seconds between ideas when nobody's playing
const BUZZ = 6; // seconds a coffee lasts
const MOST = 14; // papers in the air at once

const SKETCHES = [
  { src: "strap", w: 0.24 },
  { src: "bio", w: 0.2 },
  { src: "frame", w: 0.23 },
  { src: "card", w: 0.17 },
  { src: "wireframe", w: 0.27 },
  { src: "tablet", w: 0.24 },
];

const share = (x: number, y: number, w: number, h: number): React.CSSProperties => ({
  left: `${(x / PHOTO.w) * 100}%`,
  top: `${(y / PHOTO.h) * 100}%`,
  width: `${(w / PHOTO.w) * 100}%`,
  height: `${(h / PHOTO.h) * 100}%`,
});

// Me at the café table, cut into parts that move. Click the coffee and I drink it;
// click my hand and I draw something, which comes off the page as a sheet of paper
// you can throw.
export function Desk({ ref, figure }: DeskProps) {
  const air = useRef<HTMLDivElement>(null);
  const arm = useRef<HTMLImageElement>(null);
  const cup = useRef<HTMLDivElement>(null);
  const coffee = useRef<SVGEllipseElement>(null);
  const steam = useRef<SVGGElement>(null);
  const line = useRef<SVGPathElement>(null);
  const scribble = useRef<SVGPathElement>(null);
  const s = useRef({
    on: true, still: false,
    w: 0, h: 0, then: 0,
    papers: [] as Paper[], made: 0,
    queue: 0, drawing: 0, next: 0, art: "",
    sip: 0, level: 0, buzzed: 0,
  });

  const add = (art: string, at?: { x: number; y: number }, rush = false, mine = 0) => {
    const box = air.current;
    if (!box) return;
    const g = s.current;
    const n = mine ? g.made : g.made++;
    // Two new patterns for every real sketch.
    const sketch = !mine && n % 3 === 0 ? SKETCHES[Math.floor(n / 3) % SKETCHES.length] : null;
    const el = document.createElement("div");
    el.className = `paper ${!mine && n % 6 === 5 ? "paper-orange" : ""}`;
    el.style.setProperty("--w", String(mine || (sketch?.w ?? 0.17)));
    if (sketch) {
      const img = document.createElement("img");
      img.src = `/hero/desk/${sketch.src}.webp`;
      img.alt = "";
      img.draggable = false;
      el.append(img);
    } else {
      el.innerHTML = `<svg viewBox="-8 -8 116 116"><path d="${art}"/></svg>`;
    }
    // Not getBoundingClientRect: it's wrong while the hood is up.
    const photo = figure.current!;
    const left = photo.offsetLeft + (photo.offsetWidth * (parseFloat(getComputedStyle(photo).translate) || 0)) / 100;
    const k = photo.offsetWidth / PHOTO.w;
    const paper: Paper = {
      el,
      x: at?.x ?? left + PAGE.x * k,
      y: at?.y ?? photo.offsetTop + PAGE.y * k,
      vx: at ? 0 : rush ? g.w * (0.75 * Math.random() - 0.3) : -g.h * 0.06,
      vy: at ? 0 : -g.h * (rush ? 1.1 : 0.42),
      turn: at ? 5 : -24,
      spin: at ? 0 : 60,
      lane: n % 2 ? 0.035 : -0.035,
      born: at ? -9 : performance.now() / 1000,
      held: false,
      tossed: rush || mine > 0,
      rush,
    };
    grab(paper);
    box.append(el);
    g.papers.push(paper);
    if (g.papers.length > MOST) g.papers.shift()!.el.remove();
  };

  const grab = (p: Paper) => {
    let px = 0, py = 0, pt = 0;
    p.el.onpointerdown = (e) => {
      p.el.setPointerCapture(e.pointerId);
      p.held = p.tossed = true;
      p.rush = false;
      p.vx = p.vy = p.spin = 0;
      p.el.style.zIndex = "1";
      [px, py, pt] = [e.clientX, e.clientY, e.timeStamp];
    };
    p.el.onpointermove = (e) => {
      if (!p.held) return;
      const dt = Math.max(8, e.timeStamp - pt) / 1000;
      const dx = e.clientX - px;
      const dy = e.clientY - py;
      p.x += dx;
      p.y += dy;
      p.vx = mix(p.vx, dx / dt, 0.4);
      p.vy = mix(p.vy, dy / dt, 0.4);
      p.turn = mix(p.turn, Math.max(-18, Math.min(18, p.vx * 0.02)), 0.15);
      [px, py, pt] = [e.clientX, e.clientY, e.timeStamp];
      if (s.current.still) place(p, 0);
    };
    p.el.onpointerup = p.el.onpointercancel = (e) => {
      p.held = false;
      if (e.timeStamp - pt > 80) p.vx = p.vy = 0;
      p.spin = p.vx * 0.12;
      p.el.style.zIndex = "";
    };
  };

  const place = (p: Paper, now: number) => {
    const age = now - p.born;
    // Pops past full size, then settles.
    const size = s.current.still || age > 1 ? 1 : 1 - Math.exp(-6 * age) * Math.cos(age * 9);
    const fade = innerWidth < 768 ? clamp((p.y / s.current.h - 0.38) / 0.1) : 1;
    p.el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) rotate(${p.turn}deg) scale(${Math.max(0.08, size)})`;
    p.el.style.opacity = String(fade);
  };

  const fly = (dt: number, now: number) => {
    const g = s.current;
    const rise = -g.h * 0.045;
    g.papers = g.papers.filter((p) => {
      if (!p.held) {
        const settle = 1 - Math.exp(-dt * 1.5);
        // Ideas nobody's touched stay in the clear between my face and the words.
        const lane = (innerWidth < 768 ? 0.6 : 0.47) + p.lane;
        const want = p.tossed ? 0 : (g.w * lane - p.x) * 0.4 + Math.sin(now * 0.9 + p.lane * 90) * 12;
        p.vx = mix(p.vx, want, settle);
        p.vy = mix(p.vy, p.rush ? rise * 5 : rise, settle);
        p.spin = mix(p.spin, Math.sin(now * 0.6 + p.lane * 60) * 4 - p.turn * 0.25, settle);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.turn += p.spin * dt;
        const half = p.el.offsetWidth / 2;
        if ((p.x < half && p.vx < 0) || (p.x > g.w - half && p.vx > 0)) {
          p.vx *= -0.7;
          p.spin *= -0.7;
        }
        if (p.y > g.h - half && p.vy > 0) p.vy *= -0.6;
      }
      place(p, now);
      if (p.y < -g.h * 0.3 && !p.held) {
        p.el.remove();
        return false;
      }
      return true;
    });
  };

  const pose = (now: number) => {
    const g = s.current;
    const k = (figure.current?.offsetWidth ?? 0) / PHOTO.w;
    let angle = 0, x: number = CUP.x, y: number = CUP.y, tilt = 0;
    let sipping = false;

    if (g.sip) {
      let t = now - g.sip;
      if (t >= SIP_LENGTH) {
        g.sip = 0;
        g.buzzed = g.next = now;
      } else {
        sipping = true;
        const phase = (length: number) => {
          const u = ease(t / length);
          t -= length;
          return u;
        };
        const hop = phase(SIP.hop);
        const up = phase(SIP.lift);
        const gulp = clamp(t / SIP.drink);
        t -= SIP.drink;
        const down = phase(SIP.lower);
        const back = phase(SIP.back);
        const raised = up - down;
        angle = LIFT * raised;
        if (gulp > 0 && gulp < 1) angle += Math.sin(gulp * Math.PI * 6) * 1.2;
        const a = (angle * Math.PI) / 180;
        const gx = GRIP.x - ELBOW.x;
        const gy = GRIP.y - ELBOW.y;
        const hx = ELBOW.x + gx * Math.cos(a) - gy * Math.sin(a) + 32;
        const hy = ELBOW.y + gx * Math.sin(a) + gy * Math.cos(a) - 55;
        const inHand = hop - back;
        x = mix(CUP.x, hx, inHand);
        y = mix(CUP.y, hy, inHand) - Math.sin(inHand * Math.PI) * 160 * (raised > 0 ? 0 : 1);
        tilt = -52 * ease(gulp * 4) * (1 - down) * raised + Math.sin(inHand * Math.PI) * 25 * (raised > 0 ? 0 : 1);
        if (gulp > 0) g.level = Math.min(g.level, 1 - gulp);
      }
    }
    if (g.drawing) angle += Math.sin(now * 26) * 1.1 + Math.sin(now * 9) * 1.3;

    if (!g.sip) angle += engine.arm;

    if (arm.current) arm.current.style.transform = `rotate(${angle}deg)`;
    if (cup.current) {
      cup.current.style.transform = `translate(${(x - CUP.x) * k}px, ${(y - CUP.y) * k}px) rotate(${tilt}deg)`;
      cup.current.classList.toggle("flying", sipping);
    }
    if (coffee.current) {
      const l = g.level;
      coffee.current.setAttribute("rx", String(mix(13, 36, Math.sqrt(l))));
      coffee.current.setAttribute("ry", String(mix(5, 24, l)));
      coffee.current.setAttribute("cy", String(mix(911, 892, l)));
    }
    if (steam.current) steam.current.style.opacity = g.level > 0.95 && !sipping ? "1" : "0";
    if (line.current) {
      const u = g.drawing ? clamp((now - g.drawing) / DRAW) : 0;
      line.current.style.strokeDashoffset = String(1 - u);
      line.current.style.opacity = u ? "1" : "0";
    }
  };

  useImperativeHandle(ref, () => ({
    measure() {
      const box = air.current;
      if (!box) return;
      const g = s.current;
      g.on = readToken("--desk-toys") === 1;
      g.still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { clientWidth: w, clientHeight: h } = box;
      if (g.w && g.h) g.papers.forEach((p) => {
        p.x *= w / g.w;
        p.y *= h / g.h;
      });
      g.w = w;
      g.h = h;
      box.style.setProperty("--h", `${Math.max(h, 520)}px`);
      if (!g.on) {
        g.papers.forEach((p) => p.el.remove());
        g.papers = [];
        g.sip = g.drawing = g.queue = 0;
      } else if (!g.papers.length && !g.made && w >= 708) {
        add("", { x: w * 0.47, y: h * 0.24 });
      }
      if (g.still) g.level = 1;
      pose(performance.now() / 1000);
      g.papers.forEach((p) => place(p, performance.now() / 1000));
    },
    draw() {
      const g = s.current;
      if (!g.on || g.still || !g.w) return;
      const now = performance.now() / 1000;
      const dt = g.then ? Math.min(0.05, now - g.then) : 0;
      g.then = now;
      if (engine.ideas > 0) {
        g.queue = Math.min(3, g.queue + engine.ideas);
        engine.ideas = 0;
      }
      if (!g.next) g.next = now + 2;
      const buzzing = g.buzzed > 0 && now - g.buzzed < BUZZ;

      if (!g.sip && !buzzing) g.level = Math.min(1, g.level + dt / 3);
      if (!g.sip && !g.drawing && (g.queue > 0 || now > g.next)) {
        g.queue = Math.max(0, g.queue - 1);
        g.drawing = now;
        g.art = doodle();
        line.current?.setAttribute("d", g.art);
      }
      if (g.drawing && now - g.drawing > (buzzing ? 0.35 : DRAW)) {
        add(g.art, undefined, buzzing);
        g.drawing = 0;
        g.next = now + (buzzing ? 0.25 : REST);
      }
      fly(dt, now);
      pose(now);
    },
    buzz() {
      const g = s.current;
      if (!g.buzzed) return 0;
      const t = performance.now() / 1000 - g.buzzed;
      return clamp(t / 0.5) * clamp((BUZZ - t) / 2);
    },
  }));

  // Draw anywhere on the gray and it becomes a paper too. Mouse and pen only: on a
  // touch screen, dragging is scrolling.
  useEffect(() => {
    const paper = air.current?.parentElement;
    const path = scribble.current;
    if (!paper || !path) return;
    let lines: [number, number][][] = [];
    let drawing = false;
    let done: ReturnType<typeof setTimeout>;
    const shape = () => lines.map((l) => `M${l.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`).join("");
    const spot = (e: PointerEvent): [number, number] => {
      const b = paper.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top];
    };
    const finish = () => {
      const all = lines.flat();
      const xs = all.map(([x]) => x);
      const ys = all.map(([, y]) => y);
      const [x0, y0] = [Math.min(...xs), Math.min(...ys)];
      const size = Math.max(Math.max(...xs) - x0, Math.max(...ys) - y0, 1);
      if (all.length > 5 && size > 12) {
        const x = (x0 + Math.max(...xs)) / 2;
        const y = (y0 + Math.max(...ys)) / 2;
        const small = `M${shape().slice(1)}`.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${(50 + ((a - x) / size) * 100).toFixed(1)} ${(50 + ((b - y) / size) * 100).toFixed(1)}`);
        add(small, { x, y }, false, Math.max(0.12, Math.min(0.3, size / s.current.h)));
        const p = s.current.papers[s.current.papers.length - 1];
        if (p) place(p, performance.now() / 1000);
      }
      lines = [];
      path.setAttribute("d", "");
    };
    const down = (e: PointerEvent) => {
      if (!s.current.on || e.pointerType === "touch" || e.button || (e.target as Element).closest("button, .paper, .typefaces, .blocks")) return;
      e.preventDefault();
      clearTimeout(done);
      drawing = true;
      paper.setPointerCapture(e.pointerId);
      lines.push([spot(e)]);
    };
    const move = (e: PointerEvent) => {
      if (!drawing) return;
      lines[lines.length - 1].push(spot(e));
      path.setAttribute("d", shape());
    };
    const up = () => {
      if (!drawing) return;
      drawing = false;
      done = setTimeout(finish, 900); // time to start another line
    };
    paper.addEventListener("pointerdown", down);
    paper.addEventListener("pointermove", move);
    paper.addEventListener("pointerup", up);
    paper.addEventListener("pointercancel", up);
    return () => {
      clearTimeout(done);
      paper.removeEventListener("pointerdown", down);
      paper.removeEventListener("pointermove", move);
      paper.removeEventListener("pointerup", up);
      paper.removeEventListener("pointercancel", up);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const drink = () => {
    const g = s.current;
    if (g.still || g.sip) return;
    if (g.drawing) {
      add(g.art);
      g.drawing = 0;
    }
    g.sip = performance.now() / 1000;
  };
  const idea = () => {
    const g = s.current;
    if (g.still) {
      add(doodle(), { x: g.w * (0.3 + 0.2 * Math.random()), y: g.h * (0.15 + 0.3 * Math.random()) });
      place(g.papers[g.papers.length - 1], 0);
    } else g.queue = Math.min(3, g.queue + 1);
  };

  return (
    <>
      <div ref={figure} className="hero-cafe">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/hero/desk/base.webp" alt="Ernest sketching in a notebook, with an espresso" width={PHOTO.w} height={PHOTO.h} fetchPriority="high" className="h-full w-auto max-w-none" />
        <svg viewBox={`0 0 ${PHOTO.w} ${PHOTO.h}`} aria-hidden="true" className="absolute inset-0 h-full w-full">
          <path ref={line} pathLength={1} strokeDasharray={1} strokeDashoffset={1} transform={`translate(${PAGE.x - 50} ${PAGE.y - 45}) scale(1 .85)`} className="desk-line" />
        </svg>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={arm} src="/hero/desk/arm.webp" alt="" className="absolute max-w-none" style={{ ...share(174, 739, 541, 151), transformOrigin: `${((ELBOW.x - 174) / 541) * 100}% ${((ELBOW.y - 739) / 151) * 100}%` }} />
        <div ref={cup} className="desk-cup" style={share(899, 853, 111, 94)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/hero/desk/cup.webp" alt="" className="absolute inset-0 h-full w-full" />
          <svg viewBox="899 853 111 94" aria-hidden="true" className="absolute inset-0 h-full w-full">
            <clipPath id="cup-inside"><ellipse cx="944.5" cy="888" rx="38" ry="27.5" /></clipPath>
            <ellipse ref={coffee} cx="944.5" cy="911" rx="13" ry="5" clipPath="url(#cup-inside)" className="desk-coffee" />
          </svg>
        </div>
        <svg viewBox={`0 0 ${PHOTO.w} ${PHOTO.h}`} aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible">
          <g ref={steam} className="desk-steam">
            {[922, 944, 966].map((x) => (
              <path key={x} pathLength={1} d={`M${x} 852c-16-18 16-30 0-50s16-30 0-50`} />
            ))}
          </g>
        </svg>
        <button type="button" onClick={idea} aria-label="Draw a new idea" className="desk-toy" style={share(490, 690, 365, 195)}>
          <span className="text-small">Draw</span>
        </button>
        <button type="button" onClick={drink} aria-label="Drink the coffee" className="desk-toy" style={share(862, 770, 160, 210)}>
          <span className="text-small">Drink</span>
        </button>
      </div>
      <div ref={air} aria-hidden="true" className="desk-air">
        <svg className="absolute inset-0 h-full w-full"><path ref={scribble} className="desk-scribble" /></svg>
      </div>
    </>
  );
}
