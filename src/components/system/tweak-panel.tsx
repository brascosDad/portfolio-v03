"use client";

import { useEffect, useState } from "react";
import { setToken, TokenSlider, type TokenControl } from "./token-slider";

// Preview-only. Changes real tokens on the real pages, remembers them in this
// browser, and copies them as CSS to paste into globals.css.
// The number goes up when saved tweaks become the defaults, so old ones
// don't cover new work.
const KEY = "tweaks-4";

// Only what's being decided right now. Everything else is settled in globals.css.
const GROUPS: { title: string; controls: TokenControl[] }[] = [
  {
    title: "Case study cards",
    controls: [
      { token: "--card-title-gap", label: "Company to title", min: 0, max: 60, step: 2, unit: "px" },
      { token: "--card-badges-gap", label: "Title to badges", min: 0, max: 60, step: 2, unit: "px" },
      { token: "--card-media-gap", label: "Badges to pictures", min: 0, max: 100, step: 4, unit: "px" },
    ],
  },
  {
    title: "Spacing",
    controls: [
      { token: "--section-title-gap", label: "Section title to what's under it", min: 0, max: 80, step: 2, unit: "px" },
      { token: "--section-gap", label: "Between sections", min: 40, max: 320, step: 10, unit: "px" },
      { token: "--case-gap", label: "Between case studies", min: 40, max: 320, step: 10, unit: "px" },
    ],
  },
];

const CHOICES = [
  { title: "Card: company and years", token: "--card-meta-place", options: { Above: "above", Below: "below", Beside: "beside" } },
  { title: "Card: company and years size", token: "--card-meta-size", options: { Small: "var(--text-small)", Body: "var(--text-body)" } },
  { title: "Card: company and years weight", token: "--card-meta-weight", options: { Regular: "400", Bold: "700" } },
  { title: "Card: space between company and years", token: "--card-meta-space", options: { Tight: "0.25em", Normal: "0.4em", Wide: "1em" } },
  { title: "Home Depot: what didn’t ship", token: "--didnt-ship", options: { "Pick a concept": "concepts", Redacted: "redacted", Plain: "plain", Hood: "hood" } },
  { title: "Interactive pieces: how they say so", token: "--interactive-cue", options: { "White pill": "pill", "Orange ink": "ink", "Old pulse": "pulse", Nothing: "none" } },
  { title: "Yonas: under the monitor", token: "--yonas-detail", options: { "Leftover tasks": "tasks", Calendar: "calendar" } },
  { title: "Yonas sketches", token: "--sketches", options: { "Side by side": "row", Carousel: "carousel" } },
  { title: "Cardlytics match key", token: "--cardlytics-key", options: { "Splits into fields": "split", "Shown, still": "key", Off: "off" } },
  { title: "Cardlytics tool", token: "--cardlytics-theme", options: { Light: "light", "Dark, as it was": "dark" } },
  { title: "Autotrader card", token: "--autotrader-srp", options: { "Rebuilt in code": "code", "Old video": "video" } },
  { title: "Autotrader: what the data told us", token: "--at-data", options: { Rebuilt: "rebuilt", "Rebuilt, make and model marked": "marked", "Old video": "video" } },
  { title: "Case study backgrounds", token: "--card-color", options: { Gray: "0", "Soft glow": "1", "Solid color": "2" } },
  { title: "Designer and builds", token: "--word-toys", options: { "Underlined by hand": "2", Plain: "0", "Typefaces and blocks": "1" } },
  { title: "Finished drawings", token: "--desk-pile", options: { "Slide off": "0", "Pile up": "1" } },
  { title: "Hood handle size", token: "--hood-size", options: { Small: "0.65", Medium: "0.8", Large: "1" } },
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
