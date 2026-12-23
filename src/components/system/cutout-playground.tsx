"use client";

import { Window } from "../window";
import { CUTOUT_CONTROLS, setToken, TokenSlider } from "./token-slider";

export function CutoutPlayground() {
  const reset = () => {
    CUTOUT_CONTROLS.forEach((c) => document.documentElement.style.removeProperty(c.token));
    setToken("--tweak-reset", "1");
  };

  return (
    <div className="grid gap-20 md:grid-cols-2 md:gap-30">
      <div>
        {CUTOUT_CONTROLS.map((c) => (
          <TokenSlider key={c.token} {...c} />
        ))}
        <button type="button" onClick={reset} className="mt-10 rounded-sm border border-border px-20 py-10 text-small text-text-primary hover:border-accent">
          Put it back
        </button>
      </div>
      <Window className="min-h-[220px]" />
    </div>
  );
}
