"use client";

import { useSyncExternalStore } from "react";
import { TOKENS_CHANGED } from "./tokens";

const listen = (changed: () => void) => {
  addEventListener(TOKENS_CHANGED, changed);
  return () => removeEventListener(TOKENS_CHANGED, changed);
};

// A Tweak panel choice that swaps components instead of styles.
export function useChoice(token: string, fallback: string) {
  return useSyncExternalStore(
    listen,
    () => getComputedStyle(document.documentElement).getPropertyValue(token).trim() || fallback,
    () => fallback,
  );
}
