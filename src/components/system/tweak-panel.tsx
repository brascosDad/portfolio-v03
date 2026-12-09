"use client";

import { useEffect, useState } from "react";
import { setToken, TokenSlider, type TokenControl } from "./token-slider";

// Preview-only. Changes real tokens on the real pages, remembers them in this
// browser, and copies them as CSS to paste into globals.css.
// The number goes up when saved tweaks become the defaults, so old ones
// don't cover new work.
const KEY = "tweaks-4";

const GROUPS: { title: string; controls: TokenControl[] }[] = [
  {
    title: "Gray texture",
    controls: [
      { token: "--texture-strength", label: "Strength", min: 0.1, max: 1, step: 0.05 },
      { token: "--texture-size", label: "Size", min: 100, max: 512, step: 8, unit: "px" },
    ],
  },
  {
    title: "Case study glow",
    controls: [
      { token: "--card-glow", label: "Strength", min: 0.2, max: 1, step: 0.05 },
      { token: "--card-grain", label: "Grain", min: 0, max: 1, step: 0.05 },
    ],
  },
  {
    title: "Photo of me",
    controls: [
      { token: "--photo-size", label: "Size", min: 0.4, max: 1.8, step: 0.02 },
      { token: "--photo-x", label: "Left and right", min: 0, max: 80, step: 1 },
      { token: "--photo-y", label: "Up and down", min: -80, max: 40, step: 1 },
    ],
  },
  {
    title: "Position (grid columns)",
    controls: [
      { token: "--greeting-column", label: "Hero words", min: 5, max: 10, step: 1 },
      { token: "--wheelhouse-column", label: "Wheelhouse", min: 1, max: 8, step: 1 },
      { token: "--outcome-1", label: "First outcome", min: 1, max: 10, step: 1 },
      { token: "--outcome-2", label: "Second outcome", min: 1, max: 10, step: 1 },
      { token: "--outcome-3", label: "Third outcome", min: 1, max: 10, step: 1 },
    ],
  },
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
      { token: "--wave-count", label: "How many", min: 0, max: 24, step: 1 },
      { token: "--wave-drift", label: "Drift on their own (hero)", min: 0, max: 40, step: 1 },
      { token: "--wave-weight", label: "Thickness", min: 0.4, max: 6, step: 0.1, unit: "px" },
      { token: "--wave-strength", label: "Strength", min: 0, max: 1, step: 0.01 },
      { token: "--wave-fade", label: "Fade with distance", min: 0, max: 5, step: 0.1 },
      { token: "--wave-speed", label: "Scroll speed", min: 0, max: 2.5, step: 0.01 },
    ],
  },
  {
    title: "Outcome cards",
    controls: [
      { token: "--raised-y", label: "Height off the page", min: 0, max: 30, step: 1, unit: "px" },
      { token: "--raised-opacity", label: "Shadow", min: 0, max: 0.4, step: 0.01 },
    ],
  },
  {
    title: "Hood handle",
    controls: [
      { token: "--hood-ajar", label: "How far it hangs open", min: 0, max: 60, step: 1 },
      { token: "--hood-wiggle", label: "Seconds between wiggles", min: 1, max: 12, step: 0.5 },
    ],
  },
  {
    title: "Spacing",
    controls: [
      { token: "--hero-below", label: "Hero to walkthroughs", min: 100, max: 320, step: 10, unit: "px" },
      { token: "--section-gap", label: "Between sections", min: 40, max: 320, step: 10, unit: "px" },
      { token: "--case-gap", label: "Between case studies", min: 40, max: 320, step: 10, unit: "px" },
      { token: "--card-title-gap", label: "Company to title", min: 0, max: 60, step: 10, unit: "px" },
      { token: "--card-badges-gap", label: "Title to badges", min: 0, max: 60, step: 10, unit: "px" },
      { token: "--card-media-gap", label: "Badges to pictures", min: 0, max: 100, step: 10, unit: "px" },
      { token: "--footer-gap", label: "Above Let's work together", min: 0, max: 320, step: 10, unit: "px" },
    ],
  },
  {
    title: "Hero",
    controls: [
      { token: "--hero-height", label: "Height", min: 720, max: 1400, step: 10, unit: "px" },
      { token: "--hero-top", label: "Space under the header", min: 0, max: 120, step: 4, unit: "px" },
    ],
  },
];

const CHOICES = [
  { title: "Gray texture", token: "--texture", options: { Smooth: "none", Paper: "url(/textures/paper.webp)", Brushed: "url(/textures/brushed.webp)" } },
  { title: "Case study backgrounds", token: "--card-color", options: { Gray: "0", "Soft glow": "1", "Solid color": "2" } },
  { title: "Home Depot phones", token: "--homedepot", options: { Three: "three", Two: "two" } },
  { title: "Yonas main visual", token: "--yonas", options: { "Working tool": "tool", Reel: "reel" } },
  { title: "Cardlytics", token: "--cardlytics", options: { "Close-ups": "closeup", Original: "original" } },
  { title: "Desk toys: coffee, drawing, papers", token: "--desk-toys", options: { On: "1", Off: "0" } },
  { title: "Space under section titles", token: "--section-title-gap", options: { "12": "12px", "20": "20px", "32": "32px", "48": "48px", "64": "64px" } },
  { title: "Finished drawings", token: "--desk-pile", options: { "Slide off": "0", "Pile up": "1" } },
  { title: "Hood release", token: "--hood", options: { On: "block", Off: "none" } },
  { title: "Hood handle size", token: "--hood-size", options: { Small: "0.65", Medium: "0.8", Large: "1" } },
  { title: "What opens", token: "--hood-sheets", options: { "White, then gray": "both", "Just the gray hood": "gray" } },
  { title: "Designer and builds", token: "--word-toys", options: { "Underlined by hand": "2", Plain: "0", "Typefaces and blocks": "1" } },
  { title: "Things I love doing", token: "--hero-loves", options: { On: "block", Off: "none" } },
  { title: "Guitar box", token: "--hero-music", options: { On: "block", Off: "none" } },
  { title: "Wheelhouse color", token: "--wheelhouse-color", options: { Orange: "var(--color-accent)", "Text color": "var(--color-text-primary)" } },
  { title: "Logo pattern", token: "--pattern-on", options: { On: "1", Off: "0" } },
];

const TOKENS = [...GROUPS.flatMap((g) => g.controls.map((c) => c.token)), ...CHOICES.map((c) => c.token)];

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
              <div className="flex flex-wrap gap-10">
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
