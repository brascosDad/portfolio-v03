// Reads the live tokens defined in globals.css.
export function readToken(name: string): number {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
}

// Fired by the Tweak panel after it changes a token.
export const TOKENS_CHANGED = "tokens:changed";
