import { Fragment } from "react";
import Link from "next/link";
import { caseStudies } from "@/data/case-studies";
import { Parts } from "./system/parts";
import { WorkCard } from "./work-card";

export function WorkSection() {
  return (
    <section id="work" className="page bg-bg-primary">
      <h2 className="text-eyebrow uppercase text-text-secondary">
        Case Studies
      </h2>
      <div className="mt-20 flex flex-col gap-(--case-gap)">
        {caseStudies.map((study) => (
          <Fragment key={study.slug}>
            <WorkCard study={study} />
            {study.slug === "work/yonas-media" && (
              <div className="hidden md:[display:var(--site-story)]">
                <p className="text-body text-text-primary"><span className="font-bold">This site</span><span className="text-text-muted">, 2026</span></p>
                <h3 className="mt-(--card-title-gap) text-h2 text-text-primary">The Page You’re On, Taken Apart</h3>
                <div className="mt-(--card-media-gap)"><Parts show={6} /></div>
                <Link href="/system" className="mt-20 inline-block text-body font-bold text-accent hover:underline">See the whole design system</Link>
              </div>
            )}
          </Fragment>
        ))}
      </div>
    </section>
  );
}
