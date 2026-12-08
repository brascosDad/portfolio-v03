import { clsx } from "clsx";
import { Caption } from "../caption";

const PLATFORMS = ["Path to Pro", "Platform A", "Platform B", "Platform C"];

// Dots are out of 3, ours first. The note is about ours.
const ROWS = [
  { name: "Navigation ease", dots: [2, 3, 3, 1], note: "Multiple entry points create confusion for first-time candidates." },
  { name: "Mobile experience", dots: [3, 2, 3, 2], note: "Mobile-first design handles the majority of candidate traffic well." },
  { name: "Custom profile", dots: [3, 1, 2, 2], note: "Detailed trade-specific fields give candidates a thorough profile." },
  { name: "Skills credentialing", dots: [1, 1, 1, 2], note: "Badge system exists but lacks third-party or verified credentialing." },
  { name: "Advanced search", dots: [2, 2, 3, 1], note: "Location and trade filtering available; keyword search is limited." },
  { name: "Candidate visibility", dots: [1, 1, 2, 1], note: "Profiles are searchable but not proactively surfaced to hiring Pros." },
  { name: "Saved searches and alerts", dots: [1, 2, 2, 1], note: "No persistent search saving or candidate alert system in place." },
  { name: "AI profile assist", dots: [0, 0, 0, 0], note: "No AI assistance present at any stage of profile creation." },
  { name: "Job posting validation", dots: [0, 0, 0, 0], note: "No ratings, hire history, or company verification shown to candidates." },
];

const WORDS = ["None", "Limited", "Moderate", "Strong"];

function Dots({ filled }: { filled: number }) {
  if (!filled) return <span className="text-small font-bold text-accent">None</span>;
  return (
    <span role="img" aria-label={WORDS[filled]} className="flex gap-5">
      {[1, 2, 3].map((i) => (
        <span key={i} className={clsx("h-[10px] w-[10px] rounded-full bg-text-primary", i > filled && "opacity-15")} />
      ))}
    </span>
  );
}

export function CompetitiveGrid() {
  return (
    <div>
      <div className="cutout p-20 md:p-30">
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-small text-text-primary">
            <thead>
              <tr>
                <th className="pr-20 pb-10 font-bold"><span className="sr-only">What we compared</span></th>
                {PLATFORMS.map((p) => <th key={p} className="pr-20 pb-10 align-bottom font-bold">{p}</th>)}
              </tr>
            </thead>
            <tbody>
              {ROWS.map(({ name, dots, note }) => (
                <tr key={name} className="border-t border-text-primary/15">
                  <th scope="row" className="py-10 pr-20 align-top font-normal">
                    <span className="block font-bold">{name}</span>
                    <span className="hidden text-text-muted md:block">{note}</span>
                  </th>
                  {dots.map((d, i) => <td key={i} className="py-10 pr-20"><Dots filled={d} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-20 text-small text-text-muted">Competitors anonymized. Notes are about Path to Pro. One dot is limited, two moderate, three strong.</p>
      </div>
      <Caption className="mt-20" label="Two gaps, no one addressing them.">
        Across every platform reviewed, AI assistance for profile building and validation of job posting quality were entirely absent. These became the clearest opportunities coming out of the sprint.
      </Caption>
    </div>
  );
}
