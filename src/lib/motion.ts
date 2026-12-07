export const clamp = (x: number) => Math.max(0, Math.min(1, x));

export const ease = (x: number) => {
  const c = clamp(x);
  return c * c * (3 - 2 * c);
};

export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

// A drawing that a parent moves through time. p runs 0–1 with the scroll.
export interface Scrubbed {
  draw: (p: number) => void;
}
