import { clsx } from "clsx";
import { Caption } from "../caption";

const PLATFORMS = ["Path to Pro", "Platform A", "Platform B", "Platform C"];

// Dots are out of 3, ours first.
const ROWS = [
  { name: "Navigation ease", dots: [2, 3, 3, 1] },
  { name: "Mobile experience", dots: [3, 2, 3, 2] },
  { name: "Custom profile", dots: [3, 1, 2, 2] },
  { name: "Skills credentialing", dots: [1, 1, 1, 2] },
  { name: "Advanced search", dots: [2, 2, 3, 1] },
  { name: "Candidate visibility", dots: [1, 1, 2, 1] },
  { name: "Saved searches and alerts", dots: [1, 2, 2, 1] },
  { name: "AI profile assist", dots: [0, 0, 0, 0] },
  { name: "Job posting validation", dots: [0, 0, 0, 0] },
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
              {ROWS.map(({ name, dots }) => (
                <tr key={name} className="border-t border-text-primary/15">
                  <th scope="row" className="py-10 pr-20 align-top font-normal">
                    <span className="block font-bold">{name}</span>
                  </th>
                  {dots.map((d, i) => <td key={i} className="py-10 pr-20"><Dots filled={d} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-20 text-small text-text-muted">More dots are better. Competitors’ names are hidden.</p>
      </div>
      <Caption className="mt-20" label="Two gaps nobody filled.">
        AI help with profiles, and a way to check that a job is real.
      </Caption>
    </div>
  );
}
