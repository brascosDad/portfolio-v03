"use client";

import { useState } from "react";
import { engine, PENS } from "@/lib/engine";

const ART: Record<string, React.ReactNode> = {
  marker: (
    <>
      <path className="ink" d="M16 14q0-12 6-12t6 12v12H16z" />
      <path className="shell" d="M14 26h16l5 26v148H9V52z" />
      <path className="ink" d="M9 84h26v116H9z" />
      <path className="shell" d="M15 104h14v70H15z" />
    </>
  ),
  ballpoint: (
    <>
      <path className="metal" d="M22 2l3 10v12h-6V12z" />
      <path className="shell" d="M19 24h6l6 30v146H13V54z" />
      <path className="ink" d="M20.5 26h3v174h-3z" />
      <path className="edge" d="M18 56v144M27 56v144" />
    </>
  ),
  pencil: (
    <>
      <path className="ink" d="M22 2l4 14h-8z" />
      <path className="wood" d="M18 16h8l8 32q-3-5-6 0-3-5-6 0-3-5-6 0-3-5-6 0z" />
      <path className="dark" d="M10 48q3-5 6 0 3-5 6 0 3-5 6 0 3-5 6 0v152H10z" />
      <path className="edge" d="M18 52v148M26 52v148" />
    </>
  ),
  highlighter: (
    <>
      <path className="ink" d="M15 16L29 4v22H15z" />
      <path className="dark" d="M12 26h20l3 24H9z" />
      <path className="ink" d="M5 50h34v150H5z" />
      <path className="edge" d="M13 62v138" />
    </>
  ),
};

// Pens in a pocket at the bottom of the desk. Pick one up and everything drawn from
// then on, by me or by you, is in its ink.
export function Pens() {
  const [pen, setPen] = useState(engine.pen);

  return (
    <div className="pens" role="group" aria-label="Choose a pen">
      {PENS.map(({ id, name }) => (
        <button
          key={id}
          type="button"
          data-pen={id}
          aria-label={name}
          aria-pressed={pen === id}
          className="pen"
          onClick={() => {
            engine.pen = id;
            engine.ideas = 1;
            setPen(id);
            document.querySelector(".hero-design")?.setAttribute("data-pen", id);
          }}
        >
          <span className="desk-tip text-small">{name}</span>
          <svg viewBox="0 0 44 200" aria-hidden="true">{ART[id]}</svg>
        </button>
      ))}
    </div>
  );
}
