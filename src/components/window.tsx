import { clsx } from "clsx";
import { Waves } from "./waves";

interface WindowProps {
  children?: React.ReactNode;
  className?: string;
  // Let the orange rings show through. Needs a <WaveField> somewhere above.
  waves?: boolean;
}

// A hole cut in the white page. The shadow is the --shadow-cutout token.
export function Window({ children, className, waves = false }: WindowProps) {
  return (
    <div className={clsx("cutout", className)}>
      {waves && <Waves />}
      {children}
    </div>
  );
}
