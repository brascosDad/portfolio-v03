const COLUMNS = [
  {
    title: "What we knew",
    items: [
      { title: "Our own site", body: "Every step a candidate takes, and where it hurts." },
      { title: "Competitors", body: "How others help people find work." },
      { title: "Past research", body: "Feedback and drop-off data we already had." },
    ],
  },
  {
    title: "What we did",
    items: [
      { title: "Mapped the gaps", body: "Where we fell furthest short." },
      { title: "Scored the field", body: "Every platform, on nine measures." },
      { title: "Ranked what was left", body: "The areas where all the evidence agreed." },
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
              <p className="text-body font-bold text-text-primary">{item.title}</p>
              <p className="text-small text-text-muted">{item.body}</p>
            </div>
          ))}
        </div>
      ))}
      <div className="raised p-20 md:p-30">
        <h4 className="text-eyebrow uppercase text-text-secondary">Where to start</h4>
        <p className="mt-20 text-h1 text-accent">3 areas</p>
        <ul className="mt-10 list-disc pl-20 text-body text-text-primary">
          {AREAS.map((area) => <li key={area}>{area}</li>)}
        </ul>
      </div>
    </div>
  );
}
