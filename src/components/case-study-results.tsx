import type { Outcome } from "@/lib/types";

interface CaseStudyResultsProps {
  items: Outcome[];
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

// What came of it, right under the title. The same numbers and labels as the home page
// card, still and without the symbols.
export function CaseStudyResults({ items }: CaseStudyResultsProps) {
  return (
    <ul className="mt-20 flex gap-30 md:mt-30 md:gap-60">
      {items.map((item) => (
        <li key={item.label}>
          <p className="text-h1 tabular-nums text-text-primary">
            {item.unit === "clock" ? clock(item.to) : item.unit === "percent" ? `${item.to}%` : item.to}
            {item.outOf && <span className="text-h2 font-normal text-text-muted"><span className="sr-only"> out of </span><span aria-hidden="true">/</span>{item.outOf}</span>}
          </p>
          <p className="text-small text-text-muted">
            {item.label}
            {items.length === 1 && item.note && `, ${item.note.toLowerCase()}`}
          </p>
        </li>
      ))}
    </ul>
  );
}
