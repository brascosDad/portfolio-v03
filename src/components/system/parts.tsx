"use client";

import { useEffect, useRef, useState } from "react";
import { DRINKS, PENS } from "@/lib/engine";
import { HoodHandle } from "../hood-handle";
import { Iris } from "../iris";
import { Window } from "../window";
import { Blocks, Typefaces } from "../word-toys";

function IrisPart() {
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const now = useRef(0);

  useEffect(() => {
    let frame = 0;
    const step = () => {
      now.current += ((open ? 1 : 0) - now.current) * 0.16;
      setAt(now.current);
      if (Math.abs((open ? 1 : 0) - now.current) > 0.004) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [open]);

  return (
    <button type="button" aria-label={open ? "Close the iris" : "Open the iris"} className="cursor-pointer" onClick={() => setOpen(!open)}>
      <svg viewBox="-70 -70 140 140" width="130" aria-hidden="true"><Iris open={at} /></svg>
    </button>
  );
}

function HandlePart() {
  const [open, setOpen] = useState(false);
  return <HoodHandle open={open} onClick={() => setOpen(!open)} />;
}

const PARTS: { name: string; does: string; used: string; part: React.ReactNode }[] = [
  { name: "Handle", does: "A flap left ajar, so you’ll lift it.", used: "Hero, Home Depot", part: <HandlePart /> },
  { name: "Iris", does: "Opens wide enough for the spout. Click it.", used: "Hero, under the hood", part: <IrisPart /> },
  { name: "Blocks", does: "A word you can knock over. Click it.", used: "Hero", part: <span className="text-h1"><Blocks /></span> },
  { name: "Typefaces", does: "A word that can’t decide.", used: "Hero", part: <span className="text-h1 text-text-primary"><Typefaces /></span> },
  {
    name: "Paper", does: "Real sketches, on sheets you can throw.", used: "Hero",
    part: (
      // eslint-disable-next-line @next/next/no-img-element
      <span className="raised block rotate-[-4deg] p-10"><img src="/hero/desk/strap.webp" alt="" width={120} /></span>
    ),
  },
  {
    name: "Ink", does: "Four pens. Each is a color, a nib and a feel.", used: "Hero, under the hood",
    part: (
      <svg viewBox="0 0 130 100" width="170" aria-hidden="true">
        {PENS.map(({ id }, i) => <path key={id} data-pen={id} className="ink-line" d={`M8 ${16 + i * 23}q14 -18 28 0t28 0t28 0t28 0`} />)}
      </svg>
    ),
  },
  {
    name: "Cups", does: "3D models, set to the photo’s camera angle.", used: "Hero",
    part: (
      <span className="flex items-end">
        {DRINKS.filter((d) => d.id !== "espresso").map(({ id }) => <span key={id} data-drink={id} className="part-cup"><span className="desk-vessel" /></span>)}
      </span>
    ),
  },
  { name: "Window", does: "A hole cut in the page.", used: "Everywhere", part: <Window className="h-[90px] w-[150px]" /> },
  { name: "Raised", does: "A sheet lying on top.", used: "Everywhere", part: <span className="raised block h-[90px] w-[150px]" /> },
];

interface PartsProps {
  show?: number;
}

// The hero, taken apart. These are the live components, not pictures of them.
export function Parts({ show }: PartsProps) {
  return (
    <ol className="grid gap-20 sm:grid-cols-2 lg:grid-cols-3">
      {PARTS.slice(0, show).map(({ name, does, used, part }, i) => (
        <li key={name} className="border-t border-text-primary pt-10">
          <p className="flex justify-between text-small text-text-muted"><span>Part {String(i + 1).padStart(2, "0")}</span><span>{used}</span></p>
          <div className="flex h-[180px] items-center justify-center">{part}</div>
          <p className="text-body font-bold text-text-primary">{name}</p>
          <p className="text-small text-text-muted">{does}</p>
        </li>
      ))}
    </ol>
  );
}
