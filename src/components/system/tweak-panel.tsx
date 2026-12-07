"use client";

import { useEffect, useState } from "react";
import { CUTOUT_CONTROLS, setToken, TokenSlider, type TokenControl } from "./token-slider";

// Preview-only. Changes real tokens on the real pages, remembers them in this
// browser, and copies them as CSS to paste into globals.css.
const KEY = "tweaks";

const GROUPS: { title: string; controls: TokenControl[] }[] = [
  { title: "Cutout shadow", controls: CUTOUT_CONTROLS },
  {
    title: "Orange waves",
    controls: [
      { token: "--wave-count", label: "How many", min: 0, max: 16, step: 1 },
      { token: "--wave-weight", label: "Thickness", min: 0.4, max: 6, step: 0.1, unit: "px" },
      { token: "--wave-strength", label: "Strength", min: 0, max: 1, step: 0.01 },
      { token: "--wave-fade", label: "Fade with distance", min: 0, max: 5, step: 0.1 },
      { token: "--wave-speed", label: "Scroll speed", min: 0, max: 2.5, step: 0.01 },
    ],
  },
  {
    title: "Hero",
    controls: [
      { token: "--hero-left", label: "Left column width", min: 0.4, max: 0.65, step: 0.01 },
      { token: "--hero-small", label: "Small box starting height", min: 0.16, max: 0.45, step: 0.01 },
      { token: "--hero-picture", label: "Sunglasses size", min: 0.3, max: 1.3, step: 0.01 },
      { token: "--hero-guitar", label: "Guitar size", min: 0.6, max: 1.5, step: 0.01 },
      { token: "--hero-pan", label: "Guitar pan speed", min: 0.3, max: 1.6, step: 0.01 },
      { token: "--hero-drift", label: "Text drift", min: 0, max: 160, step: 1 },
      { token: "--hero-scroll", label: "Scroll length", min: 0.5, max: 2.2, step: 0.05 },
    ],
  },
];

const TOKENS = [...GROUPS.flatMap((g) => g.controls.map((c) => c.token)), "--wheelhouse-color"];
const COLORS = { Orange: "var(--color-accent)", "Text color": "var(--color-text-primary)" };

const changed = () =>
  Object.fromEntries(
    TOKENS.map((t) => [t, document.documentElement.style.getPropertyValue(t)]).filter(([, v]) => v),
  ) as Record<string, string>;

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(changed()));
  } catch {}
}

export function TweakPanel() {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("Copy settings");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, string>;
      Object.entries(saved).forEach(([t, v]) => TOKENS.includes(t) && setToken(t, v));
    } catch {}
  }, []);

  const copy = async () => {
    const css = Object.entries(changed()).map(([t, v]) => `${t}: ${v};`).join("\n") || "No changes yet";
    try {
      await navigator.clipboard.writeText(css);
      setNote("Copied");
    } catch {
      setNote("Copy was blocked");
    }
    setTimeout(() => setNote("Copy settings"), 2000);
  };

  const reset = () => {
    TOKENS.forEach((t) => document.documentElement.style.removeProperty(t));
    setToken("--tweak-reset", "1");
    save();
  };

  const button = "rounded-sm border border-border bg-bg-primary px-10 py-10 text-small text-text-primary";

  return (
    <div className="fixed right-10 bottom-10 z-[60] flex flex-col items-end">
      {open && (
        <div className="mb-10 max-h-[60vh] w-[280px] overflow-y-auto overscroll-contain rounded-sm border border-border bg-bg-primary p-20">
          {GROUPS.map((group) => (
            <fieldset key={group.title} className="mb-20">
              <legend className="mb-5 text-eyebrow uppercase text-text-muted">{group.title}</legend>
              {group.controls.map((c) => (
                <TokenSlider key={c.token} {...c} onChange={save} />
              ))}
            </fieldset>
          ))}
          <p className="mb-5 text-eyebrow uppercase text-text-muted">Wheelhouse color</p>
          <div className="mb-20 flex gap-10">
            {Object.entries(COLORS).map(([name, value]) => (
              <button key={name} type="button" className={button} onClick={() => { setToken("--wheelhouse-color", value); save(); }}>
                {name}
              </button>
            ))}
          </div>
          <div className="flex gap-10">
            <button type="button" className={button} onClick={copy}>{note}</button>
            <button type="button" className={button} onClick={reset}>Reset</button>
          </div>
        </div>
      )}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={button}>
        {open ? "Close" : "Tweak"}
      </button>
    </div>
  );
}
