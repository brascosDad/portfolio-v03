import type { ReactNode } from "react";
import clsx from "clsx";

interface CaptionProps {
  label?: string;
  children?: ReactNode;
  className?: string;
}

export function Caption({ label, children, className }: CaptionProps) {
  return (
    <div
      className={clsx(
        "border-l-2 border-accent py-10 px-15 rounded-r-sm bg-accent/[0.06]",
        className,
      )}
    >
      <p className="font-sans text-small text-text-primary">
        {label && <strong className="font-bold">{label}</strong>}
        {label ? " " : null}
        {children}
      </p>
    </div>
  );
}
