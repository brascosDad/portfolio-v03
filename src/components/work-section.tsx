import { caseStudies } from "@/data/case-studies";
import { WorkCard } from "./work-card";

export function WorkSection() {
  return (
    <section id="work" className="page bg-bg-primary">
      <h2 className="text-eyebrow uppercase text-text-secondary">
        Case Studies
      </h2>
      <div className="mt-(--section-title-gap) flex flex-col gap-(--case-gap)">
        {caseStudies.map((study) => (
          <WorkCard key={study.slug} study={study} />
        ))}
      </div>
    </section>
  );
}
