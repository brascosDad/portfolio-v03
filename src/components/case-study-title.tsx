import type { CSSProperties, ReactNode } from "react";
import type { CaseStudyPicture, TitleShade } from "@/lib/types";

interface CaseStudyTitleProps {
  picture: CaseStudyPicture;
  children: ReactNode;
}

// A soft circle: full strength in the middle, then an S-curve out to nothing, so no edge shows.
const STEPS = 10;
const circle = ([x, y, size, dark, soft]: TitleShade["circles"][number]) => {
  const stops = Array.from({ length: STEPS + 1 }, (_, i) => {
    const t = i / STEPS;
    const strength = dark * (1 - t * t * (3 - 2 * t));
    return `color-mix(in srgb, var(--color-title-shade) ${strength.toFixed(1)}%, transparent) ${(100 - soft + soft * t).toFixed(1)}%`;
  });
  return `radial-gradient(circle calc(${size} * var(--u)) at calc(var(--left) + ${x} * var(--u)) ${y}%, ${stops.join(", ")})`;
};

const shades = ({ phone, desktop }: CaseStudyPicture) =>
  ({ "--phone-shade": phone.circles.map(circle).join(", "), "--desktop-shade": desktop.circles.map(circle).join(", ") }) as CSSProperties;

const framing = ({ phone, desktop }: CaseStudyPicture) =>
  Object.fromEntries(
    Object.entries({ phone, desktop }).flatMap(([size, { at, zoom = 100, bright, color = 100 }]) => [
      [`--${size}-at`, at],
      [`--${size}-zoom`, zoom / 100],
      [`--${size}-filter`, `brightness(${bright}%) saturate(${color}%)`],
    ]),
  ) as CSSProperties;

// The title block, over a picture of the world the work is used in. The picture stays sharp;
// overlapping soft circles darken it only where there are words. See .case-title in globals.css.
export function CaseStudyTitle({ picture, children }: CaseStudyTitleProps) {
  return (
    <div className="case-title">
      <picture>
        {picture.wide && <source media="(min-width: 768px)" srcSet={picture.wide} />}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={picture.src} width={picture.width} height={picture.height} alt="" fetchPriority="high" className="case-title-picture" style={framing(picture)} />
      </picture>
      <div aria-hidden="true" className="case-title-shade" style={shades(picture)} />
      <div className="page case-title-words">{children}</div>
    </div>
  );
}
