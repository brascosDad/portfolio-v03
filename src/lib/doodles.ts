type Point = [number, number];

const between = (a: number, b: number) => a + Math.random() * (b - a);
const pick = (a: number, b: number) => Math.floor(between(a, b + 1));
const trace = (n: number, at: (u: number) => Point) => Array.from({ length: n + 1 }, (_, i) => at(i / n));
const TURN = Math.PI * 2;

// One-line drawings in a 100 by 100 square. The numbers are rolled each time, so
// no two come out the same.
const DOODLES: (() => Point[])[] = [
  // Spirograph
  () => {
    const n = pick(5, 11);
    const deep = between(0.35, 0.65);
    return trace(400, (u) => {
      const q = u * TURN;
      const r = 42 * (1 - deep + deep * Math.cos(q * n));
      return [50 + r * Math.cos(q), 50 + r * Math.sin(q)];
    });
  },
  // Spiral
  () => {
    const laps = pick(4, 7);
    const bumps = pick(0, 9);
    return trace(360, (u) => {
      const q = u * TURN * laps;
      const r = 43 * u * (1 + 0.06 * Math.sin(q * bumps));
      return [50 + r * Math.cos(q), 50 + r * Math.sin(q)];
    });
  },
  // Loops inside loops
  () => {
    const a = pick(2, 5);
    const b = a + pick(1, 3);
    return trace(400, (u) => [50 + 42 * Math.sin(u * TURN * a), 50 + 42 * Math.sin(u * TURN * b + 0.6)]);
  },
  // Sound waves, one row after another
  () => {
    const rows = pick(5, 8);
    const beat = between(2, 5);
    return trace(480, (u) => {
      const row = Math.min(rows - 1, Math.floor(u * rows));
      const t = u * rows - row;
      const x = row % 2 ? 1 - t : t;
      const tall = Math.exp(-(((x - 0.5) * 3.2) ** 2)) * 9;
      return [8 + 84 * x, 14 + (72 * row) / (rows - 1) + tall * Math.sin(x * TURN * beat + row)];
    });
  },
  // A square that keeps turning
  () => {
    const turns = pick(9, 16);
    const twist = between(0.1, 0.2);
    return trace(turns * 4, (u) => {
      const i = Math.round(u * turns * 4);
      const r = 46 * (1 - (i / (turns * 4)) * 0.85);
      const q = (i * TURN) / 4 + i * twist * 0.25 + TURN / 8;
      return [50 + r * Math.cos(q), 50 + r * Math.sin(q)];
    });
  },
  // Star, drawn without lifting the pen
  () => {
    const n = pick(3, 6) * 2 + 1;
    return trace(n, (u) => {
      const q = u * n * TURN * (Math.floor(n / 2) / n) - TURN / 4;
      return [50 + 43 * Math.cos(q), 50 + 43 * Math.sin(q)];
    });
  },
  // Coil running around a circle
  () => {
    const n = pick(12, 24);
    return trace(600, (u) => {
      const q = u * TURN;
      return [50 + 31 * Math.cos(q) + 12 * Math.cos(q * n), 50 + 31 * Math.sin(q) + 12 * Math.sin(q * n)];
    });
  },
];

let last = -1;

export function doodle() {
  let i = pick(0, DOODLES.length - 1);
  if (i === last) i = (i + 1) % DOODLES.length;
  last = i;
  return `M${DOODLES[i]().map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;
}
