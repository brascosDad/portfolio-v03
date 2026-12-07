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

// The hand-drawn wobble every hero ring shares. It only depends on the angle, so
// rings with the same center can't cross.
export const wobble = (q: number) => 1 + 0.022 * Math.sin(q * 5 + 0.4) + 0.011 * Math.sin(q * 9);
