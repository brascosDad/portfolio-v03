const COLUMNS = [
  {
    title: "Inputs",
    items: [
      { title: "Current state audit", body: "End-to-end mapping of the existing candidate journey — from landing page through job application — with friction points documented at each stage." },
      { title: "Competitive review", body: "Documentation of how comparable platforms handle onboarding, profile building, search, and job matching for candidates." },
      { title: "Existing research", body: "Prior user feedback, usability findings, and drop-off data collected across previous quarters — brought into the sprint as a third signal." },
    ],
  },
  {
    title: "Sprint activities",
    items: [
      { title: "Opportunity mapping", body: "Used the current state audit as a baseline to identify where experience gaps were largest and where a future state could meaningfully diverge." },
      { title: "Competitive benchmarking", body: "Scored each platform across nine dimensions to surface experience gaps, shared pain points, and heuristic violations across the field." },
      { title: "Thematic research review", body: "Resurfaced recurring themes from prior user feedback — frustrations, unmet needs, and patterns that had appeared across multiple sessions but not yet been addressed." },
      { title: "Opportunity prioritization", body: "Draws from all three inputs. Ranked candidate areas by signal strength — where findings from the audit, competitive review, and existing research all pointed in the same direction." },
    ],
  },
];

const AREAS = ["Onboarding", "Profile building", "Job application"];

// How the sprint got from what we knew to three things worth testing.
export function SprintStructure() {
  return (
    <div className="grid gap-20 lg:grid-cols-3">
      {COLUMNS.map((column) => (
        <div key={column.title} className="cutout p-20 md:p-30">
          <h4 className="text-eyebrow uppercase text-text-secondary">{column.title}</h4>
          {column.items.map((item) => (
            <div key={item.title} className="mt-20">
              <p className="text-small font-bold text-text-primary">{item.title}</p>
              <p className="mt-5 text-small text-text-muted">{item.body}</p>
            </div>
          ))}
        </div>
      ))}
      <div className="raised p-20 md:p-30">
        <h4 className="text-eyebrow uppercase text-text-secondary">Output</h4>
        <p className="mt-20 text-h1 text-accent">3</p>
        <p className="text-small font-bold text-text-primary">Opportunity areas identified</p>
        <ul className="mt-10 list-disc pl-20 text-small text-text-primary">
          {AREAS.map((area) => <li key={area}>{area}</li>)}
        </ul>
        <p className="mt-20 text-small text-text-muted">Each backed by converging evidence from the current state, competitive landscape, and existing research.</p>
        <p className="mt-20 text-small font-bold text-text-primary">The sprint didn&rsquo;t produce designs. It produced the right questions.</p>
      </div>
    </div>
  );
}
