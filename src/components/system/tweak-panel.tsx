"use client";

import { useEffect, useState } from "react";
import { CUTOUT_CONTROLS, setToken, TokenSlider, type TokenControl } from "./token-slider";

// Preview-only. Changes real tokens on the real pages, remembers them in this
// browser, and copies them as CSS to paste into globals.css.
// The number goes up when saved tweaks become the defaults, so old ones
// don't cover new work.
const KEY = "tweaks-3";

const GROUPS: { title: string; controls: TokenControl[] }[] = [
  { title: "Cutout shadow", controls: CUTOUT_CONTROLS },
  {
    title: "Pattern size and darkness",
    controls: [
      { token: "--pattern-size", label: "Size", min: 12, max: 600, step: 2, unit: "px" },
      { token: "--pattern-strength", label: "Darkness", min: 0, max: 0.2, step: 0.005 },
    ],
  },
  {
    title: "Orange waves",
    controls: [
      { token: "--wave-count", label: "How many", min: 0, max: 16, step: 1 },
      { token: "--wave-gap", label: "Space between (hero)", min: 14, max: 90, step: 1, unit: "px" },
      { token: "--wave-weight", label: "Thickness", min: 0.4, max: 6, step: 0.1, unit: "px" },
      { token: "--wave-strength", label: "Strength", min: 0, max: 1, step: 0.01 },
      { token: "--wave-fade", label: "Fade with distance", min: 0, max: 5, step: 0.1 },
      { token: "--wave-speed", label: "Scroll speed", min: 0, max: 2.5, step: 0.01 },
    ],
  },
  {
    title: "Spacing",
    controls: [{ token: "--footer-gap", label: "Above Let's work together", min: 0, max: 240, step: 10, unit: "px" }],
  },
  {
    title: "Hero",
    controls: [
      { token: "--hero-height", label: "Height", min: 680, max: 1200, step: 10, unit: "px" },
      { token: "--hero-top", label: "Space under the header", min: 0, max: 120, step: 4, unit: "px" },
      { token: "--hero-below", label: "Space below", min: 20, max: 240, step: 10, unit: "px" },
      { token: "--hero-row", label: "Bottom row starting height", min: 0.15, max: 0.45, step: 0.01 },
      { token: "--hero-scroll", label: "Scroll length", min: 0.3, max: 2, step: 0.05 },
      { token: "--jam-guitar", label: "Guitar size", min: 0.6, max: 1.6, step: 0.05 },
      { token: "--jam-water", label: "Water level", min: 0.5, max: 0.95, step: 0.01 },
    ],
  },
];

const TOKENS = [...GROUPS.flatMap((g) => g.controls.map((c) => c.token)), "--wheelhouse-color", "--pattern-on"];
const CHOICES = [
  { title: "Wheelhouse color", token: "--wheelhouse-color", options: { Orange: "var(--color-accent)", "Text color": "var(--color-text-primary)" } },
  { title: "Logo pattern", token: "--pattern-on", options: { On: "1", Off: "0" } },
];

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
          {CHOICES.map((choice) => (
            <fieldset key={choice.token} className="mb-20">
              <legend className="mb-5 text-eyebrow uppercase text-text-muted">{choice.title}</legend>
              <div className="flex gap-10">
                {Object.entries(choice.options).map(([name, value]) => (
                  <button key={name} type="button" className={button} onClick={() => { setToken(choice.token, value); save(); }}>
                    {name}
                  </button>
                ))}
              </div>
            </fieldset>
          ))}
          {GROUPS.map((group) => (
            <fieldset key={group.title} className="mb-20">
              <legend className="mb-5 text-eyebrow uppercase text-text-muted">{group.title}</legend>
              {group.controls.map((c) => (
                <TokenSlider key={c.token} {...c} onChange={save} />
              ))}
            </fieldset>
          ))}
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
