import { clsx } from "clsx";
import { Waves } from "./waves";

interface WindowProps {
  children?: React.ReactNode;
  className?: string;
  // Let the orange rings show through. Needs a <WaveField> somewhere above.
  // "source" is the window the sound comes from: its rings never fade.
  waves?: boolean | "source";
}

// A hole cut in the white page. The shadow is the --shadow-cutout token.
export function Window({ children, className, waves = false }: WindowProps) {
  return (
    <div className={clsx("cutout", className)}>
      {waves && <Waves source={waves === "source"} />}
      {children}
    </div>
  );
}
