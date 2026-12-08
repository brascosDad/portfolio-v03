import { clsx } from "clsx";
import { HoodIcon } from "./hood-icon";

interface HoodHandleProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  open: boolean;
  paddle?: React.Ref<HTMLSpanElement>;
}

// A flap you lift, left ajar over orange so you'll want to.
export function HoodHandle({ open, paddle, className, ...button }: HoodHandleProps) {
  return (
    <button type="button" aria-expanded={open} aria-label={open ? "Shut the hood" : "Open the hood"} className={clsx("handle", className)} {...button}>
      <span className="hood-well" />
      <span ref={paddle} className="hood-paddle"><HoodIcon /></span>
    </button>
  );
}
