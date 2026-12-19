"use client";

import { useEffect, useState } from "react";
import { readToken, TOKENS_CHANGED } from "@/lib/tokens";

export interface TokenControl {
  token: string;
  label: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
}

export function setToken(token: string, value: string) {
  document.documentElement.style.setProperty(token, value);
  dispatchEvent(new Event(TOKENS_CHANGED));
}

export function TokenSlider({ token, label, min, max, step, unit = "", onChange }: TokenControl & { onChange?: () => void }) {
  const [value, setValue] = useState<number | null>(null);

  useEffect(() => {
    const sync = () => setValue(readToken(token));
    sync();
    addEventListener(TOKENS_CHANGED, sync);
    return () => removeEventListener(TOKENS_CHANGED, sync);
  }, [token]);

  return (
    <label className="block text-small text-text-primary">
      <span className="flex justify-between gap-10">
        <span>{label}</span>
        <span className="text-text-muted tabular-nums">{value === null ? "" : `${value}${unit}`}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value ?? min}
        onChange={(e) => {
          setToken(token, `${e.target.value}${unit}`);
          onChange?.();
        }}
        className="block h-[28px] w-full accent-accent"
      />
    </label>
  );
}

export const CUTOUT_CONTROLS: TokenControl[] = [
  { token: "--cutout-opacity", label: "Darkness", min: 0, max: 0.8, step: 0.01 },
  { token: "--cutout-y", label: "Depth", min: 0, max: 30, step: 1, unit: "px" },
  { token: "--cutout-x", label: "Sideways", min: -15, max: 15, step: 1, unit: "px" },
  { token: "--cutout-blur", label: "Softness", min: 0, max: 50, step: 1, unit: "px" },
  { token: "--cutout-spread", label: "Spread", min: -15, max: 10, step: 1, unit: "px" },
  { token: "--cutout-edge", label: "Paper edge", min: 0, max: 0.6, step: 0.01 },
];
