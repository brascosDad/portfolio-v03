export type Point = [number, number];

export const toPath = (lines: Point[][]) =>
  lines.map((l) => `M${l.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`).join("");

export const fromPath = (d: string): Point[][] =>
  d.split("M").filter(Boolean).map((l) => l.split("L").map((p) => p.split(" ").map(Number) as Point));

export const inkLength = (lines: Point[][]) =>
  lines.reduce((sum, l) => l.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : a), sum), 0);

// The first part of a drawing, as if the pen had only gone that far.
export function drawnSoFar(lines: Point[][], length: number): Point[][] {
  const out: Point[][] = [];
  let left = length;
  for (const l of lines) {
    const so: Point[] = [l[0]];
    out.push(so);
    for (let i = 1; i < l.length; i++) {
      const [a, b] = [l[i - 1], l[i]];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d > left) {
        const u = left / d;
        so.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
        return out;
      }
      left -= d;
      so.push(b);
    }
  }
  return out;
}
