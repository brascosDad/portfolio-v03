"use client";

import { clsx } from "clsx";
import { HoodIcon } from "./hood-icon";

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
      <button type="button" className="case-hood-pull" aria-expanded={open} aria-label={open ? "Shut the hood" : "Open the hood"} onClick={onToggle}>
        <span className="hood-well" />
        <span className="hood-paddle"><HoodIcon /></span>
      </button>
    </div>
  );
}
