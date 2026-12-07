// Orange sound rings. One set of paths per window; <WaveField> lines them up
// so a ring that leaves one window picks up in the next.
const MAX_RINGS = 16;

function ring(k: number): string {
  const steps = 160;
  let d = "";
  for (let j = 0; j < steps; j++) {
    const q = (j / steps) * Math.PI * 2;
    const r = 1 + 0.022 * Math.sin(q * 5 + k * 2.1) + 0.012 * Math.sin(q * 9 + k) + 0.004 * Math.sin(q * 23);
    d += `${j ? "L" : "M"}${(Math.cos(q) * r).toFixed(4)} ${(Math.sin(q) * r).toFixed(4)}`;
  }
  return `${d}Z`;
}

const RINGS = Array.from({ length: MAX_RINGS }, (_, k) => ring(k));

export function Waves({ source = false }: { source?: boolean }) {
  return (
    <svg data-waves={source ? "source" : ""} aria-hidden="true" className="waves">
      {RINGS.map((d, k) => (
        <path key={k} d={d} />
      ))}
    </svg>
  );
}
