"use client";

import { useEffect, useImperativeHandle, useRef } from "react";
import { drawnSoFar, fromPath, inkLength, toPath, type Point } from "@/lib/ink";
import { DESK_DRAWN, engine } from "@/lib/engine";
import { clamp, ease, mix } from "@/lib/motion";
import { TALL } from "./spout";
import { steamer } from "@/lib/steam";
import { readToken } from "@/lib/tokens";

export interface DeskHandle {
  measure: () => void;
  draw: () => void;
  // How much a drink is speeding me up: 1 at most, under 0 to slow down.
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
  size: number;
  held: boolean;
  wait: number; // seconds before it heads for the pile
  // Where it sits on the pile, as a share of the window's height. Null once thrown.
  pile: { x: number; y: number; turn: number } | null;
}

// Something to draw, in a 100 by 100 square. Real sketches come with a picture of
// their ink; the lines are the order it goes down in.
interface Art {
  lines: Point[][];
  length: number;
  seconds: number;
  ink?: { src: string; x: number; y: number; w: number; h: number; nib: number };
}

// Everything on the photo is in the photo's own pixels.
const PHOTO = { w: 1023, h: 1100 };
const ELBOW = { x: 200, y: 815 };
const GRIP = { x: 700, y: 800 };
const CUP = { x: 944, y: 903 };
// The paper being drawn on: a fresh page over the notepad, the same size, tucked under
// my left hand's fingers. The drawing fills its height.
const SHEET = { x: 668, y: 780, w: 330, h: 172, turn: -2 };
const FINGERS = { x: 810, y: 735 };
// I'm a puppet: the photo cut apart and mounted on plywood, pinned at the joints. My
// right arm works like a robot's (a SCARA arm): a motor at the shoulder swings the upper
// arm, a belt down its back turns the elbow, and the two together put the pen anywhere
// on the page. To drink, the shoulder holds still and only the elbow swings.
// My left arm has one hinge, at the elbow, and shoves finished sheets onto the pile.
type Box = [number, number, number, number];
const SHOULDER = { x: 118, y: 585 };
const LEFT_ELBOW = { x: 630, y: 475 };
const NIB = { x: 655, y: 760 }; // the pen's tip, at rest
const UPPER = Math.hypot(ELBOW.x - SHOULDER.x, ELBOW.y - SHOULDER.y);
const FORE = Math.hypot(NIB.x - ELBOW.x, NIB.y - ELBOW.y);
// Boxes come from scripts/puppet/pieces.py, which cuts the pieces and mounts them.
const PIECES: Record<"rUp" | "rFo" | "lFo", { src: string; box: Box; pivot: { x: number; y: number } }> = {
  rUp: { src: "r-upper", box: [29, 476, 239, 407], pivot: SHOULDER },
  rFo: { src: "r-fore-pencil", box: [136, 711, 656, 186], pivot: ELBOW },
  lFo: { src: "l-fore", box: [585, 430, 288, 316], pivot: LEFT_ELBOW },
};
// Degrees my left forearm swings to shove a sheet onto the pile
const REACH = -34;
// A point of a drawing (its viewBox runs -8 to 108) to where it is on the sheet, in
// photo pixels: the pen goes exactly where the ink goes.
const onSheet = (u: number, v: number) => {
  const k = SHEET.h / 116; // the drawing's square sits in the middle of the page
  const [lx, ly] = [(u + 8) * k - SHEET.h / 2, (v + 8) * k - SHEET.h / 2];
  const a = (SHEET.turn * Math.PI) / 180;
  return { x: SHEET.x + lx * Math.cos(a) - ly * Math.sin(a), y: SHEET.y + lx * Math.sin(a) + ly * Math.cos(a) };
};
const deg = (r: number) => (r * 180) / Math.PI;
// Where the elbow goes so the pen reaches a point: the two circles around the shoulder
// and the pen cross in two places, and the one nearer where the elbow was wins.
function reach(tx: number, ty: number, near: { x: number; y: number }) {
  const dx = tx - SHOULDER.x, dy = ty - SHOULDER.y;
  const d = Math.min(Math.hypot(dx, dy), UPPER + FORE - 1);
  const a = (UPPER * UPPER - FORE * FORE + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, UPPER * UPPER - a * a));
  const [ux, uy] = [dx / Math.hypot(dx, dy), dy / Math.hypot(dx, dy)];
  const [mx, my] = [SHOULDER.x + ux * a, SHOULDER.y + uy * a];
  const one = { x: mx - uy * h, y: my + ux * h };
  const two = { x: mx + uy * h, y: my - ux * h };
  return Math.hypot(one.x - near.x, one.y - near.y) < Math.hypot(two.x - near.x, two.y - near.y) ? one : two;
}
const turn = (x: number, y: number, about: { x: number; y: number }, degrees: number) => {
  const a = (degrees * Math.PI) / 180;
  const [dx, dy] = [x - about.x, y - about.y];
  return { x: about.x + dx * Math.cos(a) - dy * Math.sin(a), y: about.y + dx * Math.sin(a) + dy * Math.cos(a) };
};
// Where each pen lies on the notebook once I set it down to drink: the same spot it
// was in my hand, so it looks let go of, not moved.
const PEN_DOWN: Record<string, [number, number, number, number]> = {
  marker: [565, 711, 85, 67],
  ballpoint: [558, 713, 101, 64],
  highlighter: [581, 716, 93, 62],
  pencil: [554, 710, 114, 68],
};
const LIFT = -55; // degrees the forearm turns to sip: about 3/4 of the old lift, not up into my face
const SIP = { hop: 0.5, lift: 0.65, drink: 1.2, lower: 0.55, back: 0.5 };
const SIP_LENGTH = Object.values(SIP).reduce((a, b) => a + b);
const CARRY = { grab: 0.2, swing: 0.6, back: 0.8 };
const REST = 4; // seconds between drawings when nobody's playing
// What I drink from. Sizes are in photo pixels, as if the photo were taken straight on:
// how tall it is, and where the drink sits when it's empty and full.
// `mouth` is how far below the top edge the middle of the opening sits, seen from the
// photo's angle: where the refiller's nozzle stops so it pours in from the top.
const VESSELS: Record<string, { tall: number; empty: number; full: number; hold: number; mouth: number }> = {
  espresso: { tall: 60, empty: 6, full: 57, hold: 0, mouth: 15 },
  matcha: { tall: 124, empty: 12, full: 106, hold: 30, mouth: 10 },
  beer: { tall: 195, empty: 14, full: 186, hold: 62, mouth: 7 },
};
const FRAMES = 11; // pictures of the mug and the glass, empty to full
// An empty cup fills from the bottom, by itself: nothing comes out of the table.
const FILL = { pour: 0.4, stop: 2.2, done: 2.5 };
const BUZZ = 6; // seconds a drink lasts
const MOST = 12; // sheets on the pile
const PAPER = 0.17; // a sheet's width, as a share of the window's height

const SKETCHES = ["frame", "bio", "strap"];

let masks = 0;

function artwork(art: Art) {
  const svg = (inside: string) => `<svg viewBox="-8 -8 116 116" data-pen="${engine.pen}">${inside}</svg>`;
  if (!art.ink) return svg(`<path class="ink-line" data-ink />`);
  const { src, x, y, w, h, nib } = art.ink;
  const id = `ink-${masks++}`;
  return svg(
    `<mask id="${id}"><path data-ink fill="none" stroke="white" stroke-width="${nib}" stroke-linecap="round" stroke-linejoin="round" /></mask>` +
    `<mask id="${id}-art" style="mask-type:alpha"><image href="/hero/desk/${src}.webp" x="${x}" y="${y}" width="${w}" height="${h}" /></mask>` +
    `<g mask="url(#${id})" data-reveal><rect x="${x}" y="${y}" width="${w}" height="${h}" class="ink-fill" mask="url(#${id}-art)" /></g>`,
  );
}

const share = (x: number, y: number, w: number, h: number): React.CSSProperties => ({
  left: `${(x / PHOTO.w) * 100}%`,
  top: `${(y / PHOTO.h) * 100}%`,
  width: `${(w / PHOTO.w) * 100}%`,
  height: `${(h / PHOTO.h) * 100}%`,
});

const pin = ({ x, y }: { x: number; y: number }): React.CSSProperties => ({ left: `${(x / PHOTO.w) * 100}%`, top: `${(y / PHOTO.h) * 100}%` });

// Me at the café table, cut into parts that move. Click the coffee and I drink it;
// click my hand and I draw something, then my other hand puts it on the pile. You can
// throw any sheet you like.
export function Desk({ ref, figure }: DeskProps) {
  const air = useRef<HTMLDivElement>(null);
  const piece = useRef<Partial<Record<keyof typeof PIECES, HTMLImageElement | null>>>({});
  const elbowPin = useRef<HTMLSpanElement>(null);
  const cup = useRef<HTMLDivElement>(null);
  const coffee = useRef<SVGEllipseElement>(null);
  const steam = useRef<HTMLCanvasElement>(null);
  const vessel = useRef<HTMLDivElement>(null);
  const puff = useRef<ReturnType<typeof steamer>>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const scribble = useRef<SVGPathElement>(null);
  const penDown = useRef<HTMLImageElement>(null);
  const hand = useRef("pen"); // what my right hand is holding: "pen", "empty" or "cup"
  const s = useRef({
    on: true, still: false, away: true,
    w: 0, h: 0, then: 0,
    pile: { x: 0, y: 0 },
    papers: [] as Paper[], made: 0, art: {} as Record<string, Art>,
    queue: 0, next: 0,
    drawing: null as null | { art: Art; began: number; seconds: number }, tip: [50, 50] as Point,
    nib: { x: NIB.x, y: NIB.y }, elbow: { x: ELBOW.x, y: ELBOW.y },
    carry: null as null | { paper: Paper | null; began: number; from: number; held?: SVGElement | null; most?: number },
    sip: 0, level: 0, buzzed: 0, drink: "espresso", fill: 0, pen: "pencil",
  });

  // The photo's pixels to the window's, without getBoundingClientRect: that's wrong
  // while the hood is up.
  const spot = (x: number, y: number) => {
    const photo = figure.current!;
    const k = photo.offsetWidth / PHOTO.w;
    const shift = (photo.offsetWidth * (parseFloat(getComputedStyle(photo).translate) || 0)) / 100;
    return { x: photo.offsetLeft + shift + x * k, y: photo.offsetTop + y * k, k };
  };

  const slot = (mess = 0.02) => ({
    x: (Math.random() * 2 - 1) * mess,
    y: -Math.random() * mess, // up, not down onto the words
    turn: (Math.random() * 2 - 1) * (6 + mess * 60),
  });

  const add = (inside: Node | string, paper: Partial<Paper>, width = PAPER) => {
    const g = s.current;
    const el = document.createElement("div");
    el.className = "paper";
    el.style.setProperty("--w", String(width));
    if (typeof inside === "string") el.innerHTML = inside;
    else el.append(inside);
    const p: Paper = { el, x: g.pile.x, y: g.pile.y, vx: 0, vy: 0, turn: 0, size: 1, held: false, wait: 0, pile: slot(), ...paper };
    grab(p);
    air.current!.append(el);
    g.papers.push(p);
    if (g.papers.length > MOST) g.papers.shift()!.el.remove();
    return p;
  };

  const grab = (p: Paper) => {
    let px = 0, py = 0, pt = 0;
    p.el.onpointerdown = (e) => {
      p.el.setPointerCapture(e.pointerId);
      p.held = true;
      p.pile = null;
      p.vx = p.vy = 0;
      air.current?.append(p.el); // top of the pile
      p.el.setPointerCapture(e.pointerId);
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
      if (s.current.still) place(p);
    };
    p.el.onpointerup = p.el.onpointercancel = (e) => {
      p.held = false;
      if (e.timeStamp - pt > 80) p.vx = p.vy = 0;
    };
  };

  const place = (p: Paper) => {
    p.el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) rotate(${p.turn}deg) scale(${p.size})`;
  };

  const settle = (dt: number) => {
    const g = s.current;
    g.papers.forEach((p) => {
      if (p.held || g.carry?.paper === p) return;
      if (p.wait > 0) p.wait -= dt;
      else if (p.pile && g.away) {
        // Done with it: it slides off the right edge, picking up speed, and is gone.
        p.vx = Math.min(p.vx + dt * 2600, 2200);
        p.x += p.vx * (g.still ? 1 : dt);
        p.y -= p.vx * dt * 0.08;
        p.turn = mix(p.turn, p.pile.turn + 8, 1 - Math.exp(-dt * 3));
        p.size = mix(p.size, 1, 1 - Math.exp(-dt * 7));
      } else if (p.pile) {
        const u = g.still ? 1 : 1 - Math.exp(-dt * 7);
        p.x = mix(p.x, g.pile.x + p.pile.x * g.h, u);
        p.y = mix(p.y, g.pile.y + p.pile.y * g.h, u);
        p.turn = mix(p.turn, p.pile.turn, u);
        p.size = mix(p.size, 1, u);
      } else {
        // Thrown: slides, bounces off the edges, stops.
        const drag = Math.exp(-dt * 2.2);
        p.vx *= drag;
        p.vy *= drag;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.turn += p.vx * dt * 0.05;
        const half = p.el.offsetWidth / 2;
        if ((p.x < half && p.vx < 0) || (p.x > g.w - half && p.vx > 0)) p.vx *= -0.7;
        if ((p.y < half && p.vy < 0) || (p.y > g.h - half && p.vy > 0)) p.vy *= -0.7;
      }
      place(p);
    });
    if (g.away) g.papers = g.papers.filter((p) => {
      const gone = !!p.pile && !p.held && p.x - p.el.offsetWidth / 2 > g.w;
      if (gone) p.el.remove();
      return !gone;
    });
  };

  // What to draw next, always something I've really drawn. Asked: whatever the dial
  // under the hood says. On my own: the next one in the stack.
  const choose = (asked: boolean): Art | undefined => {
    const g = s.current;
    const real = Object.keys(g.art);
    const id = asked && g.art[engine.pick] ? engine.pick : real[(g.made++ * 5) % real.length];
    return g.art[id];
  };

  const ink = (on: Element, art: Art, u: number) => {
    const so = u < 1 ? drawnSoFar(art.lines, art.length * u) : art.lines;
    on.querySelector("[data-ink]")?.setAttribute("d", toPath(so));
    if (u >= 1) on.querySelector("[data-reveal]")?.removeAttribute("mask");
    return so[so.length - 1]?.[so[so.length - 1].length - 1] ?? [50, 50];
  };

  const finish = (rushed: boolean, now: number) => {
    const g = s.current;
    const done = sheet.current?.querySelector("svg");
    if (!g.drawing || !sheet.current || !done) return;
    ink(sheet.current, g.drawing.art, 1);
    g.drawing = null;
    dispatchEvent(new Event(DESK_DRAWN));
    const at = spot(SHEET.x, SHEET.y);
    const small = (SHEET.h * at.k) / (PAPER * g.h);
    // On coffee there's no time to be neat: it goes straight to the pile.
    if (rushed) {
      sheet.current.style.opacity = "0";
      const paper = add(done, { x: at.x, y: at.y, turn: SHEET.turn, size: small });
      paper.pile = slot(0.1);
      place(paper);
      return;
    }
    // Otherwise my left hand shoves it across the notebook. It stays where it is in the
    // picture, under my hand, and only leaves for the pile once the hand is back.
    sheet.current.style.opacity = "1";
    g.carry = { paper: null, began: now, from: small, held: done, most: 0 };
  };

  const pose = (now: number) => {
    const g = s.current;
    const k = (figure.current?.offsetWidth ?? 0) / PHOTO.w;
    let angle = 0, x: number = CUP.x, y: number = CUP.y, tilt = 0;
    let sipping = false;
    let holdsCup = false;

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
        const { hold } = VESSELS[g.drink];
        const hx = ELBOW.x + gx * Math.cos(a) - gy * Math.sin(a) + 32;
        const hy = ELBOW.y + gx * Math.sin(a) + gy * Math.cos(a) - 55 + hold;
        const inHand = hop - back;
        // Once the cup reaches my hand I'm holding it, until I start putting it back.
        holdsCup = hop >= 1 && back <= 0;
        x = mix(CUP.x, hx, inHand);
        y = mix(CUP.y, hy, inHand) - Math.sin(inHand * Math.PI) * 160 * (raised > 0 ? 0 : 1);
        tilt = -52 * ease(gulp * 4) * (1 - down) * raised + Math.sin(inHand * Math.PI) * 25 * (raised > 0 ? 0 : 1);
        if (gulp > 0) g.level = Math.min(g.level, 1 - gulp);
      }
    }
    if (!g.sip) angle += engine.arm;

    // The pen follows the line going down on the page, with a little shake. Off the
    // page it settles back to where it rests, and the shoulder and elbow work out
    // between them how to get it there.
    let [tx, ty] = [NIB.x, NIB.y];
    if (g.drawing) {
      const at = onSheet(g.tip[0], g.tip[1]);
      tx = at.x + Math.sin(now * 31) * 0.5;
      ty = at.y + Math.cos(now * 27) * 0.5;
    }
    const follow = g.still ? 1 : g.drawing ? 0.6 : 0.12;
    g.nib.x = mix(g.nib.x, tx, follow);
    g.nib.y = mix(g.nib.y, ty, follow);
    const e = (g.elbow = reach(g.nib.x, g.nib.y, g.elbow));
    const shoulder = deg(Math.atan2(e.y - SHOULDER.y, e.x - SHOULDER.x) - Math.atan2(ELBOW.y - SHOULDER.y, ELBOW.x - SHOULDER.x));
    const fore = deg(Math.atan2(g.nib.y - e.y, g.nib.x - e.x) - Math.atan2(NIB.y - ELBOW.y, NIB.x - ELBOW.x)) + angle;

    let left = 0;
    if (g.carry) {
      const { paper, began, from } = g.carry;
      const t = now - began;
      const swing = ease((t - CARRY.grab) / CARRY.swing);
      const back = ease((t - CARRY.grab - CARRY.swing) / CARRY.back);
      const late = ease((t - CARRY.grab - 0.12) / CARRY.swing) - ease((t - CARRY.grab - CARRY.swing - 0.1) / CARRY.back);
      left = REACH * (0.6 * (swing - back) + 0.4 * late);
      const sh = sheet.current;
      if (g.carry.held && sh) {
        // The page is under my fingers, so it turns with my hand as I shove it, then
        // keeps sliding the way it was going, the same size, and fades as it goes.
        const most = (g.carry.most = Math.min(g.carry.most ?? 0, left));
        const c = turn(SHEET.x, SHEET.y, LEFT_ELBOW, most);
        const after = t - CARRY.grab - CARRY.swing;
        let [ox, oy] = [0, 0];
        if (after > 0) {
          const a = turn(FINGERS.x, FINGERS.y, LEFT_ELBOW, most);
          const b = turn(FINGERS.x, FINGERS.y, LEFT_ELBOW, most - 1);
          const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
          const go = 700 * after; // photo pixels a second, the speed it left my hand at
          [ox, oy] = [((b.x - a.x) / len) * go, ((b.y - a.y) / len) * go];
        }
        sh.style.transform = `translate(${(c.x - SHEET.x + ox) * k}px, ${(c.y - SHEET.y + oy) * k}px) rotate(${most}deg)`;
        sh.style.opacity = String(1 - clamp(after / 0.45));
        if (after > 0.45) {
          sh.style.opacity = "0";
          sh.style.transform = "";
          g.carry.held = null;
        }
      }
      if (paper && (back > 0 || !paper.pile)) g.carry.paper = null; // let go
      else if (paper) {
        const f = turn(FINGERS.x, FINGERS.y, LEFT_ELBOW, left);
        const hand = spot(f.x, f.y);
        paper.x = hand.x + mix(SHEET.x - FINGERS.x, 45, swing) * k;
        paper.y = hand.y + mix(SHEET.y - FINGERS.y, -10, swing) * k;
        paper.turn = mix(-4, 14, swing);
        paper.size = mix(from, 0.9, swing);
        place(paper);
      }
      if (t > CARRY.grab + CARRY.swing + CARRY.back + 0.1) g.carry = null;
    }

    // To drink I set the pen down and pick the cup up in the same hand. The espresso
    // cup is in the photo of my hand; the mug and the pint still fly to it.
    const inHand = holdsCup && g.drink === "espresso";
    const holding = !sipping ? "pen" : inHand ? "cup" : "empty";
    if (holding !== hand.current) {
      hand.current = holding;
      const fo = piece.current.rFo;
      if (fo) fo.src = `/hero/desk/r-fore-${holding === "pen" ? g.pen : holding}.webp`;
    }
    if (penDown.current) {
      const [px, py, pw, ph] = PEN_DOWN[g.pen] ?? PEN_DOWN.marker;
      if (penDown.current.dataset.pen !== g.pen) {
        penDown.current.dataset.pen = g.pen;
        // and the ink showing in the middle of the drawing arm's screws
        penDown.current.parentElement?.querySelectorAll<HTMLElement>(".ply-pin-ink").forEach((p) => { p.dataset.pen = g.pen; });
        Object.assign(penDown.current.style, share(px, py, pw, ph));
        penDown.current.src = `/hero/desk/pen-${g.pen}.webp`;
      }
      penDown.current.style.opacity = sipping ? "1" : "0";
    }
    const move = (name: keyof typeof PIECES, dx: number, dy: number, degrees: number) => {
      const el = piece.current[name];
      if (el) el.style.transform = `translate(${dx * k}px, ${dy * k}px) rotate(${degrees}deg)`;
    };
    move("rUp", 0, 0, shoulder);
    move("rFo", e.x - ELBOW.x, e.y - ELBOW.y, fore);
    move("lFo", 0, 0, left);
    Object.assign(engine, { shoulder, fore, left });
    if (elbowPin.current) Object.assign(elbowPin.current.style, { left: `${(e.x / PHOTO.w) * 100}%`, top: `${(e.y / PHOTO.h) * 100}%` });
    figure.current?.style.setProperty("--k", `${k}px`);
    if (cup.current) {
      cup.current.style.transform = `translate(${(x - CUP.x) * k}px, ${(y - CUP.y) * k}px) rotate(${tilt}deg)`;
      cup.current.classList.toggle("flying", sipping);
      cup.current.style.visibility = inHand ? "hidden" : "";
    }
    // A drink just picked under the hood starts empty.
    const l = engine.drink === g.drink ? g.level : 0;
    const v = VESSELS[engine.drink];
    // The drink's surface is a circle seen from the photo's angle: lower in the cup is
    // smaller and further down, and the front of the rim hides part of it.
    if (coffee.current) {
      const rx = mix(26, 36, l);
      coffee.current.setAttribute("rx", String(rx));
      coffee.current.setAttribute("ry", String(rx * 0.72));
      coffee.current.setAttribute("cy", String(mix(928, 890.5, Math.max(0, l))));
      coffee.current.style.opacity = l > 0.01 ? "1" : "0";
    }
    if (vessel.current) vessel.current.style.backgroundPositionX = `${(Math.round(l * (FRAMES - 1)) / (FRAMES - 1)) * 100}%`;
    if (steam.current) {
      // Beer isn't hot.
      steam.current.style.opacity = l > 0.8 && !sipping && engine.drink !== "beer" ? "1" : "0";
      steam.current.style.translate = `0 ${-(v.tall - 60) * TALL * k}px`;
    }
    if (!g.still) puff.current?.(now, 1);
  };

  // The pile goes right above the greeting.
  const findPile = () => {
    const g = s.current;
    const words = air.current?.parentElement?.querySelector<HTMLElement>(".hero-greeting");
    const title = words?.querySelector<HTMLElement>("h1");
    const size = PAPER * g.h;
    if (!words || !title || g.w < 708) g.pile = { x: g.w * 0.8, y: g.h * 0.52 };
    else g.pile = {
      x: words.offsetLeft + size * 0.62,
      y: Math.max(size * 0.6, words.offsetTop + title.offsetTop - size * 0.8),
    };
  };

  useImperativeHandle(ref, () => ({
    measure() {
      const box = air.current;
      if (!box) return;
      const g = s.current;
      g.on = readToken("--desk-toys") === 1;
      g.away = readToken("--desk-pile") === 0;
      g.still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { clientWidth: w, clientHeight: h } = box;
      if (g.w && g.h) g.papers.forEach((p) => {
        p.x *= w / g.w;
        p.y *= h / g.h;
      });
      g.w = w;
      g.h = h;
      box.style.setProperty("--h", `${h}px`);
      findPile();
      if (!g.on) {
        g.papers.forEach((p) => p.el.remove());
        g.papers = [];
        g.sip = g.queue = g.made = 0;
        g.drawing = g.carry = null;
        if (sheet.current) sheet.current.style.opacity = "0";
      } else if (!g.papers.length && !g.made && h && !g.away) {
        SKETCHES.forEach((src) => add(`<img src="/hero/desk/${src}.webp" alt="" draggable="false">`, {}));
        g.made = 1;
      }
      if (g.still) g.level = 1;
      pose(performance.now() / 1000);
      // Sheets on the pile stay on it while the window changes size.
      g.papers.forEach((p) => {
        if (p.pile && !g.away && !p.held && !p.wait && g.carry?.paper !== p && p.size > 0.99) {
          p.x = g.pile.x + p.pile.x * h;
          p.y = g.pile.y + p.pile.y * h;
          p.turn = p.pile.turn;
        }
        place(p);
      });
    },
    draw() {
      const g = s.current;
      if (!g.on || g.still || !g.w || !sheet.current) return;
      const now = performance.now() / 1000;
      const dt = g.then ? Math.min(0.05, now - g.then) : 0;
      g.then = now;
      if (engine.ideas > 0) {
        g.queue = Math.min(3, g.queue + engine.ideas);
        engine.ideas = 0;
      }
      if (!g.next) g.next = now + 1.5;
      // A new drink fills the cup from empty.
      if (engine.drink !== g.drink && !engine.open) {
        g.drink = engine.drink;
        g.level = g.buzzed = g.fill = 0;
      }
      if (engine.pen !== g.pen) {
        g.pen = engine.pen;
        if (hand.current === "pen" && piece.current.rFo) piece.current.rFo.src = `/hero/desk/r-fore-${g.pen}.webp`;
      }
      const after = g.buzzed > 0 && now - g.buzzed < BUZZ;
      const buzzing = after && g.drink === "espresso";
      if (figure.current) figure.current.style.rotate = after && g.drink === "beer" ? `${Math.sin(now * 2.2) * 1.6 * clamp((BUZZ - now + g.buzzed) / 2)}deg` : "";

      if (engine.sip && !engine.open && !g.sip && g.level > 0.95) {
        engine.sip = false;
        drink();
      }
      if (!g.sip && !after && !g.fill && g.level < 0.05 && !engine.open) g.fill = now + 0.6;
      if (g.fill) {
        const t = now - g.fill;
        if (t > FILL.pour) g.level = Math.max(g.level, clamp((t - FILL.pour - 0.15) / (FILL.stop - FILL.pour - 0.15)));
        if (t > FILL.done) g.fill = 0;
      }
      if (!g.sip && !g.drawing && !g.carry && (g.queue > 0 || now > g.next)) {
        const art = choose(g.queue > 0);
        if (!art) return; // still loading
        g.queue = Math.max(0, g.queue - 1);
        g.drawing = { art, began: now, seconds: buzzing ? 0.6 : art.seconds };
        sheet.current.innerHTML = artwork(art);
        sheet.current.style.opacity = "1";
      }
      if (g.drawing) {
        const u = clamp((now - g.drawing.began) / g.drawing.seconds);
        g.tip = ink(sheet.current, g.drawing.art, u);
        if (u >= 1) {
          finish(buzzing, now);
          g.next = now + (buzzing ? 0.1 : REST);
        }
      }
      settle(dt);
      pose(now);
    },
    buzz() {
      const g = s.current;
      if (!g.buzzed) return 0;
      const t = performance.now() / 1000 - g.buzzed;
      const much = clamp(t / 0.5) * clamp((BUZZ - t) / 2);
      return g.drink === "espresso" ? much : g.drink === "matcha" ? -much * 0.025 : 0;
    },
  }));

  useEffect(() => {
    if (steam.current) puff.current = steamer(steam.current);
    // Load the other pictures of my forearm ahead of time, so the first sip or pen
    // change doesn't wait on them.
    ["empty", "cup", "ballpoint", "highlighter", "pencil"].forEach((n) => (new Image().src = `/hero/desk/r-fore-${n}.webp`));
  }, []);

  useEffect(() => {
    fetch("/hero/desk/drawings.json")
      .then((r) => r.json())
      .then((all: Record<string, { x: number; y: number; w: number; h: number; pen: number; d: string }>) => {
        Object.entries(all).forEach(([id, { d, pen, ...box }]) => {
          const lines = fromPath(d);
          s.current.art[id] = { lines, length: inkLength(lines), seconds: 7, ink: { src: `art-${id}`, nib: pen, ...box } };
        });
      })
      .catch(() => {});
  }, []);

  // Draw anywhere on the gray and it becomes a paper too. Mouse and pen only: on a
  // touch screen, dragging is scrolling.
  useEffect(() => {
    const paper = air.current?.parentElement;
    const path = scribble.current;
    if (!paper || !path) return;
    let lines: Point[][] = [];
    let drawing = false;
    let done: ReturnType<typeof setTimeout>;
    const here = (e: PointerEvent): Point => {
      const b = paper.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top];
    };
    const keep = () => {
      const all = lines.flat();
      const xs = all.map(([x]) => x);
      const ys = all.map(([, y]) => y);
      const size = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 1);
      if (all.length > 5 && size > 12) {
        const x = (Math.max(...xs) + Math.min(...xs)) / 2;
        const y = (Math.max(...ys) + Math.min(...ys)) / 2;
        const scaled = lines.map((l) => l.map(([a, b]): Point => [50 + ((a - x) / size) * 100, 50 + ((b - y) / size) * 100]));
        const art: Art = { lines: scaled, length: 0, seconds: 0 };
        const p = add(artwork(art), { x, y, wait: 0.7 });
        ink(p.el, art, 1);
        p.size = Math.max(0.4, size / (PAPER * s.current.h));
        place(p);
        if (s.current.still) settle(1);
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
      lines.push([here(e)]);
    };
    const move = (e: PointerEvent) => {
      if (!drawing) return;
      lines[lines.length - 1].push(here(e));
      path.setAttribute("d", toPath(lines));
    };
    const up = () => {
      if (!drawing) return;
      drawing = false;
      done = setTimeout(keep, 900); // time to start another line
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
    const now = performance.now() / 1000;
    if (g.still || g.sip || g.level < 0.95 || (g.fill && now - g.fill < FILL.done)) return; // wait for it to fill
    finish(true, now);
    g.sip = now;
  };
  const idea = () => {
    const g = s.current;
    if (!g.still) {
      g.queue = Math.min(3, g.queue + 1);
      return;
    }
    const art = choose(true);
    if (!art) return;
    const p = add(artwork(art), {});
    ink(p.el, art, 1);
    settle(1);
  };

  return (
    <>
      <div ref={figure} className="hero-cafe">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/hero/desk/torso.webp" alt="Ernest sketching in a notebook, with an espresso" width={PHOTO.w} height={PHOTO.h} fetchPriority="high" className="ply-torso h-full w-auto max-w-none" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/hero/desk/saucer.webp" alt="" className="desk-saucer" style={share(850, 830, 173, 170)} />
        <div aria-hidden="true" className="desk-coaster" style={share(878, 892, 150, 84)} />
        <div ref={sheet} aria-hidden="true" className="desk-sheet" style={{ ...share(SHEET.x - SHEET.w / 2, SHEET.y - SHEET.h / 2, SHEET.w, SHEET.h), rotate: `${SHEET.turn}deg` }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={penDown} src="/hero/desk/pen-pencil.webp" alt="" aria-hidden="true" className="desk-pen-down" style={share(...PEN_DOWN.pencil)} />
        {/* Each piece on its own layer, so its plywood edge and shadow fall straight down
            however it turns. Each forearm lies over its upper arm, rounded around the
            elbow pin. My left upper arm is part of me; it doesn't move. */}
        {(["rUp", "rFo", "lFo"] as const).map((name) => {
          const { src, box, pivot } = PIECES[name];
          return (
            <div key={name} aria-hidden="true" className="ply">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={(el) => { piece.current[name] = el; }}
                src={`/hero/desk/${src}.webp`}
                alt=""
                style={{ ...share(...box), transformOrigin: `${((pivot.x - box[0]) / box[2]) * 100}% ${((pivot.y - box[1]) / box[3]) * 100}%` }}
              />
            </div>
          );
        })}
        <span aria-hidden="true" className="ply-pin ply-pin-ink" data-pen="pencil" style={pin(SHOULDER)} />
        <span ref={elbowPin} aria-hidden="true" className="ply-pin ply-pin-ink" data-pen="pencil" style={pin(ELBOW)} />
        <span aria-hidden="true" className="ply-pin" style={pin(LEFT_ELBOW)} />
        <div ref={cup} className="desk-cup" style={share(899, 853, 111, 94)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/hero/desk/cup.webp" alt="" className="desk-espresso absolute inset-0 h-full w-full" />
          <div ref={vessel} aria-hidden="true" className="desk-vessel" />
          <svg viewBox="899 853 111 94" aria-hidden="true" className="desk-espresso absolute inset-0 h-full w-full">
            <clipPath id="cup-inside"><ellipse cx="943.5" cy="888" rx="37.5" ry="27" /></clipPath>
            <ellipse ref={coffee} cx="944.5" cy="928" rx="26" ry="18.7" clipPath="url(#cup-inside)" className="desk-coffee" />
          </svg>
        </div>
        <canvas ref={steam} aria-hidden="true" className="desk-steam" style={share(844, 590, 200, 310)} />
        <button type="button" onClick={idea} aria-label="Draw a new idea" className="desk-toy" style={share(490, 690, 365, 195)}>
          <span className="desk-tip text-small">Draw</span>
        </button>
        <button type="button" onClick={drink} aria-label="Drink" className="desk-toy" style={share(862, 800, 160, 180)}>
          <span className="desk-tip text-small">Drink</span>
        </button>
      </div>
      <div ref={air} aria-hidden="true" className="desk-air">
        <svg className="absolute inset-0 h-full w-full">
          <filter id="graphite" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="grain" />
            <feColorMatrix in="grain" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -5 3.4" result="holes" />
            <feComposite in="SourceGraphic" in2="holes" operator="in" />
          </filter>
          <path ref={scribble} className="desk-scribble" />
        </svg>
      </div>
    </>
  );
}
