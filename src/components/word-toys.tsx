"use client";

import { useEffect, useRef, useState } from "react";
import { readToken, TOKENS_CHANGED } from "@/lib/tokens";
import { DESK_DRAWN, engine, PEN_CHOSEN } from "@/lib/engine";

const FONTS = ["playfair-display", "bebas-neue", "pacifico", "monoton", "special-elite", "bungee-shade", "permanent-marker", "silkscreen", "unifrakturcook"];

// "builds", one letter per entry, one string per row.
const LETTERS = [
  ["X...", "X...", "XXX.", "X..X", "X..X", "X..X", "XXX."],
  ["....", "....", "X..X", "X..X", "X..X", "X..X", ".XXX"],
  ["X", ".", "X", "X", "X", "X", "X"],
  ["X", "X", "X", "X", "X", "X", "X"],
  ["...X", "...X", ".XXX", "X..X", "X..X", "X..X", ".XXX"],
  ["....", "....", ".XXX", "X...", ".XX.", "...X", "XXX."],
];
const ROWS = 7;

let across = 0;
// Uprights are two blocks wide, so the word is as bold as its neighbors.
const BOLD = LETTERS.map((rows) => rows.map((r) => (r.length === 1 ? r + r : r[0] + r + r[3])));
const BLOCKS = BOLD.flatMap((rows) => {
  const x0 = across;
  across += rows[0].length + 1;
  return rows.flatMap((row, y) => [...row].flatMap((c, x) => (c === "X" ? [{ x: x0 + x, y }] : [])));
})
  // Bottom row first, the way you'd stack them.
  .sort((a, b) => b.y - a.y || a.x - b.x);
const COLUMNS = across - 1;

export function Blocks() {
  const [falling, setFalling] = useState(false);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (!falling) return;
    const t = setTimeout(() => {
      setFalling(false);
      setRound((n) => n + 1);
    }, 1000);
    return () => clearTimeout(t);
  }, [falling]);

  return (
    <span
      key={round}
      className={falling ? "blocks falling" : "blocks"}
      onClick={() => setFalling(true)}
      style={{ "--columns": COLUMNS, "--rows": ROWS, "--wait": round ? "0s" : "0.9s" } as React.CSSProperties}
    >
      {BLOCKS.map(({ x, y }, i) => (
        <i key={i} style={{ "--x": x, "--y": y, "--i": i, "--a": Math.sin(i * 12.9).toFixed(2), "--b": Math.cos(i * 78.2).toFixed(2) } as React.CSSProperties} />
      ))}
    </span>
  );
}

export function Typefaces() {
  const own = useRef<HTMLSpanElement>(null);
  const face = useRef<HTMLSpanElement>(null);
  const over = useRef(false);
  const [font, setFont] = useState(-1); // -1 is the site's own

  // Every typeface is scaled to the same width, so the sentence never moves.
  useEffect(() => {
    const el = face.current;
    if (!el || !own.current) return;
    el.style.fontFamily = font < 0 ? "" : `"designer-${FONTS[font]}"`;
    const fit = own.current.offsetWidth / Math.max(1, el.offsetWidth);
    el.style.transform = font < 0 ? "" : `scale(${Math.min(1.05, fit)})`;
  }, [font]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let t: ReturnType<typeof setTimeout>;
    let spins = FONTS.length + 1; // run through all of them once on load
    let alive = true;
    const step = () => {
      if (!alive) return;
      setFont((f) => (f + 2) % (FONTS.length + 1) - 1);
      spins -= 1;
      t = setTimeout(step, spins > 0 ? 140 : over.current ? 220 : 4000);
    };
    Promise.all(FONTS.map((f) => document.fonts.load(`40px "designer-${f}"`, "designer"))).catch(() => {}).then(() => {
      if (alive) t = setTimeout(step, 1400);
    });
    const nudge = () => {
      over.current = true;
      clearTimeout(t);
      step();
    };
    const leave = () => { over.current = false; };
    const el = own.current?.parentElement;
    el?.addEventListener("pointerenter", nudge);
    el?.addEventListener("pointerleave", leave);
    return () => {
      alive = false;
      clearTimeout(t);
      el?.removeEventListener("pointerenter", nudge);
      el?.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <span className="typefaces">
      <span ref={own} className="invisible">designer</span>
      <span ref={face} className="typeface">designer</span>
    </span>
  );
}

// "builds", underlined once by hand right after my hand finishes its first drawing: in
// pencil to start, and restyled (same line) whenever another pen is loaded.
export function Underline() {
  const [drawn, setDrawn] = useState(false);
  const [pen, setPen] = useState("pencil");

  useEffect(() => {
    const follow = () => setPen(engine.pen);
    addEventListener(PEN_CHOSEN, follow);
    return () => removeEventListener(PEN_CHOSEN, follow);
  }, []);

  useEffect(() => {
    let done = false;
    const draw = () => {
      if (done) return;
      done = true;
      setDrawn(true);
    };
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // If the desk isn't drawing (toys off, a slow machine), it still gets its line.
    const t = setTimeout(draw, still ? 0 : 9000);
    addEventListener(DESK_DRAWN, draw);
    return () => {
      clearTimeout(t);
      removeEventListener(DESK_DRAWN, draw);
    };
  }, []);

  return (
    <span className={drawn ? "underline-word drawn" : "underline-word"} data-pen={pen}>
      builds
      <svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
        <path d="M3 7 C 22 5.4, 48 4.3, 72 4.6 S 94 5.4, 97 4" pathLength={1} />
      </svg>
    </span>
  );
}

interface WordToysProps {
  text: string;
}

// The greeting. --word-toys: 0 plain, 1 "designer" tries on typefaces and "builds" is
// blocks you can knock over, 2 plain with "builds" underlined by hand.
export function WordToys({ text }: WordToysProps) {
  const [mode, setMode] = useState(2);

  useEffect(() => {
    const read = () => setMode(readToken("--word-toys"));
    read();
    addEventListener(TOKENS_CHANGED, read);
    return () => removeEventListener(TOKENS_CHANGED, read);
  }, []);

  if (mode === 0) return text;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(/(designer|builds)/).map((part, i) =>
          mode === 2
            ? part === "builds" ? <Underline key={i} /> : part
            : part === "designer" ? <Typefaces key={i} /> : part === "builds" ? <Blocks key={i} /> : part,
        )}
      </span>
    </>
  );
}
