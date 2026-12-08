"use client";

import { clsx } from "clsx";
import { HoodHandle } from "./hood-handle";

interface CaseHoodProps {
  open: boolean;
  onToggle: () => void;
  lid: React.ReactNode;
  children: React.ReactNode;
}

// The hero's hood, for case studies: a gray lid over the story behind a decision. Same
// handle, so people who found the first one know what this does.
export function CaseHood({ open, onToggle, lid, children }: CaseHoodProps) {
  return (
    <div className={clsx("case-hood", open && "open")}>
      <div className="case-hood-box">
        <div className="case-hood-bay" inert={!open} aria-live="polite">{children}</div>
        <div className="case-hood-lid" inert={open}>{lid}</div>
      </div>
      <HoodHandle open={open} className="mt-10 mr-20 ml-auto" onClick={onToggle} />
    </div>
  );
}
