import { caseStudies } from "@/data/case-studies";
import { WorkCard } from "./work-card";

export function WorkSection() {
  return (
    <section id="work" className="page bg-bg-primary">
      <h2 className="text-eyebrow uppercase text-text-secondary">
        Case Studies
      </h2>
      {/* Each card has 10px on top for its hover lift; take it back so the gap you see is the token */}
      <div className="mt-[calc(var(--section-title-gap)-10px)] flex flex-col gap-(--case-gap)">
        {caseStudies.map((study) => (
          <WorkCard key={study.slug} study={study} />
        ))}
      </div>
    </section>
  );
}
