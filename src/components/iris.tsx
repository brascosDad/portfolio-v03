const BLADES = 8;
export const IRIS_HOLE = 46;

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
  return {
    hole: corners.map((c) => c.map((n) => n.toFixed(1)).join()).join(" "),
    // Each blade's edge runs on to the rim
    edges: corners.map(([x, y], k) => {
      const a = (k / BLADES) * Math.PI * 2 + twist + Math.PI / 2 + Math.PI / BLADES;
      const [dx, dy] = [Math.cos(a), Math.sin(a)];
      const dot = x * dx + y * dy;
      const far = -dot + Math.sqrt(Math.max(0, dot * dot + 56 * 56 - x * x - y * y));
      return `M${x.toFixed(1)} ${y.toFixed(1)}L${(x + dx * far).toFixed(1)} ${(y + dy * far).toFixed(1)}`;
    }).join(""),
  };
}

// Goes inside an <svg>, centered on 0,0.
export function Iris({ open }: IrisProps) {
  const { hole, edges } = irisShape(open);
  return (
    <>
      <radialGradient id="iris-blades"><stop offset="0.2" stopColor="var(--color-text-secondary)" /><stop offset="1" stopColor="var(--color-device)" /></radialGradient>
      <circle r="66" className="spout-ring" />
      <circle r="56" fill="url(#iris-blades)" />
      <path data-iris="edges" d={edges} className="spout-edges" />
      <polygon data-iris="hole" points={hole} className="spout-hole" />
      <circle r="56" className="spout-lip" />
    </>
  );
}
