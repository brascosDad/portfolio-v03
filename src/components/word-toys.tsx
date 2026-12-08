"use client";

import { useEffect, useRef, useState } from "react";
import { readToken, TOKENS_CHANGED } from "@/lib/tokens";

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

interface BlocksProps {
  // One element per letter, so each can move like a piston.
  pistons?: boolean;
}

export function Blocks({ pistons = false }: BlocksProps) {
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

  if (pistons) {
    return BOLD.map((rows, l) => (
      <span key={l} className="blocks hood-piston" style={{ "--columns": rows[0].length, "--rows": ROWS } as React.CSSProperties}>
        {rows.flatMap((row, y) => [...row].map((c, x) => c === "X" && <i key={`${x}-${y}`} style={{ "--x": x, "--y": y } as React.CSSProperties} />))}
      </span>
    ));
  }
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

function Typefaces() {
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

interface WordToysProps {
  text: string;
}

// The greeting, with two words that do what they say: "designer" tries on
// typefaces and "builds" is built out of blocks. Click the blocks to knock them over.
export function WordToys({ text }: WordToysProps) {
  const [on, setOn] = useState(true);

  useEffect(() => {
    const read = () => setOn(readToken("--word-toys") === 1);
    read();
    addEventListener(TOKENS_CHANGED, read);
    return () => removeEventListener(TOKENS_CHANGED, read);
  }, []);

  if (!on) return text;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(/(designer|builds)/).map((part, i) =>
          part === "designer" ? <Typefaces key={i} /> : part === "builds" ? <Blocks key={i} /> : part,
        )}
      </span>
    </>
  );
}
