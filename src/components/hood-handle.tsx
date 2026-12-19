import { clsx } from "clsx";
import { HoodIcon } from "./hood-icon";

interface HoodHandleProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  open: boolean;
  paddle?: React.Ref<HTMLSpanElement>;
  /** "flap" (the one we kept) or "pull", the first try: a T-handle on a cable. */
  kind?: "flap" | "pull";
}

// A flap you lift, left ajar over orange so you'll want to. The first try was a pull:
// a handle on a cable that slides out of the same slot. Both read the same --pull, so
// dragging, clicking and the wiggle drive either one.
export function HoodHandle({ open, paddle, kind = "flap", className, ...button }: HoodHandleProps) {
  return (
    <button type="button" aria-expanded={open} aria-label={open ? "Shut the hood" : "Open the hood"} className={clsx("handle", kind === "pull" && "is-pull", className)} {...button}>
      <span className="hood-well" />
      {kind === "pull" ? (
        <span ref={paddle} className="hood-slide">
          <span className="hood-cable" />
          <span className="hood-knob"><i /><i /><i /></span>
        </span>
      ) : (
        <span ref={paddle} className="hood-paddle"><HoodIcon /></span>
      )}
    </button>
  );
}
