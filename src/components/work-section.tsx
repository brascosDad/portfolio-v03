import { caseStudies } from "@/data/case-studies";
import { WorkCard } from "./work-card";

export function WorkSection() {
  return (
    <section id="work" className="w-full bg-bg-primary max-w-[1440px] mx-auto px-10 md:px-30 lg:px-60">
      <h2 className="text-eyebrow uppercase text-text-secondary">
        Case Studies
      </h2>
      <div className="mt-[20px] flex flex-col gap-(--case-gap)">
        {caseStudies.map((study) => (
          <WorkCard key={study.slug} study={study} />
        ))}
      </div>
    </section>
  );
}
