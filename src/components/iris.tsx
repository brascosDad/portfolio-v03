const BLADES = 8;
export const IRIS_HOLE = 46;
const RIM = 56; // the blades' outer edge, under the housing

interface IrisProps {
  open: number; // 0 to 1
}

// The shapes of a lens iris, as SVG attributes.
export function irisShape(open: number) {
  const twist = (1 - open) * 0.9;
  const reach = Math.max(1, (IRIS_HOLE * open) / Math.cos(Math.PI / BLADES));
  const corners = Array.from({ length: BLADES }, (_, k) => {
    const a = (k / BLADES) * Math.PI * 2 + twist;
    return [reach * Math.cos(a), reach * Math.sin(a)];
  });
  // Where each blade's edge meets the rim
  const ends = corners.map(([x, y], k) => {
    const a = (k / BLADES) * Math.PI * 2 + twist + Math.PI / 2 + Math.PI / BLADES;
    const [dx, dy] = [Math.cos(a), Math.sin(a)];
    const dot = x * dx + y * dy;
    const far = -dot + Math.sqrt(Math.max(0, dot * dot + RIM * RIM - x * x - y * y));
    return [x + dx * far, y + dy * far];
  });
  const f = (n: number) => n.toFixed(1);
  return {
    hole: corners.map((c) => c.map(f).join()).join(" "),
    edges: corners.map(([x, y], k) => `M${f(x)} ${f(y)}L${f(ends[k][0])} ${f(ends[k][1])}`).join(""),
    // Each blade: from its corner out to the rim, round the rim to the next blade's
    // edge, and back in along that edge
    blades: corners.map(([x, y], k) => {
      const n = (k + 1) % BLADES;
      return `M${f(x)} ${f(y)}L${f(ends[k][0])} ${f(ends[k][1])}A${RIM} ${RIM} 0 0 1 ${f(ends[n][0])} ${f(ends[n][1])}L${f(corners[n][0])} ${f(corners[n][1])}Z`;
    }),
  };
}

// Goes inside an <svg>, centered on 0,0. A machined iris: a brushed steel housing with
// a bevel, dark anodised blades that catch the light one by one, and a hole with depth.
export function Iris({ open }: IrisProps) {
  const { hole, edges, blades } = irisShape(open);
  return (
    <>
      <defs>
        <linearGradient id="iris-housing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--color-bg-primary)" />
          <stop offset="0.45" stopColor="var(--color-border)" />
          <stop offset="0.55" stopColor="var(--color-device)" />
          <stop offset="1" stopColor="var(--color-border)" />
        </linearGradient>
        <linearGradient id="iris-bevel" x1="1" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="var(--color-bg-primary)" />
          <stop offset="1" stopColor="var(--color-text-secondary)" />
        </linearGradient>
        <linearGradient id="iris-blade-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--color-text-secondary)" />
          <stop offset="1" stopColor="var(--color-text-primary)" />
        </linearGradient>
        <linearGradient id="iris-blade-b" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--color-device)" />
          <stop offset="1" stopColor="var(--color-text-primary)" />
        </linearGradient>
        <radialGradient id="iris-depth">
          <stop offset="0.55" stopColor="var(--color-text-primary)" />
          <stop offset="1" stopColor="var(--color-text-primary)" stopOpacity="0.6" />
        </radialGradient>
      </defs>
      <circle r="68" fill="url(#iris-housing)" className="iris-housing" />
      <circle r="60" className="iris-bevel" />
      <g data-iris="blades">
        {blades.map((d, k) => <path key={k} d={d} className={`iris-blade iris-blade-${k % 2 ? "a" : "b"}`} />)}
      </g>
      <path data-iris="edges" d={edges} className="iris-edges" />
      <polygon data-iris="hole" points={hole} fill="url(#iris-depth)" />
      <circle r="57" className="iris-lip" />
    </>
  );
}
