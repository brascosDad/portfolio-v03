import type { Metadata } from "next";
import { WaveField } from "@/components/wave-field";
import { Window } from "@/components/window";
import { Parts } from "@/components/system/parts";
import { CutoutPlayground } from "@/components/system/cutout-playground";
import { share } from "@/lib/share";
import { baseline, decisions, rules, today, typeStyles } from "@/data/system";

export const metadata: Metadata = {
  title: "How this site is built — Ernest Son",
  description: "The design system behind this portfolio: a few rules, and tests that enforce them.",
  openGraph: share("How this site is built — Ernest Son", "/system"),
};

function Section({ heading, intro, children }: { heading: string; intro: string; children: React.ReactNode }) {
  return (
    <section className="mt-60 md:mt-80">
      <h2 className="text-h2 text-text-primary">{heading}</h2>
      <p className="mt-10 max-w-[38em] text-body text-text-muted">{intro}</p>
      <div className="mt-20 md:mt-30">{children}</div>
    </section>
  );
}

export default function SystemPage() {
  const numbers = [
    { label: "Rules broken in the code", before: baseline.violations, after: today.violations },
    { label: "Font sizes", before: baseline.fontSizes, after: today.fontSizes },
    { label: "Font weights", before: baseline.fontWeights, after: today.fontWeights },
  ];

  return (
    <div className="page pt-60 pb-80 md:pt-80">
      <WaveField reach={1}>
        <Window waves className="min-h-[300px] p-20 md:min-h-[380px] md:p-30 lg:p-40">
          <span data-wave-origin="0.5,0.5" aria-hidden="true" className="absolute right-[6%] bottom-[10%] size-120" />
          <div className="relative max-w-[38em]">
            <p className="text-eyebrow uppercase text-text-muted">How this site is built</p>
            <h1 className="mt-10 text-h1 text-text-primary">This portfolio is a case study, too.</h1>
            <p className="mt-20 text-body text-text-primary">
              I set the rules. An AI agent builds inside them. Tests stop anything that breaks them from going live.
            </p>
          </div>
        </Window>
      </WaveField>

      <Section
        heading="My own site was breaking my own rules"
        intro="The old site had a design system document. Nobody was checking it, including me. So before redesigning anything, I turned the rules into a test and counted."
      >
        <dl className="grid gap-10 md:grid-cols-3 md:gap-20">
          {numbers.map((n) => (
            <Window key={n.label} className="p-20 md:p-30">
              <dt className="text-body text-text-primary">{n.label}</dt>
              <dd className="mt-10 text-h1 text-text-primary">
                <span className="text-text-muted">{n.before}</span> <span aria-hidden="true">→</span>
                <span className="sr-only"> to </span> {n.after}
              </dd>
            </Window>
          ))}
        </dl>
      </Section>

      <Section
        heading="One idea: the page is a sheet of paper"
        intro="Every gray area is a hole cut in it. That look is one shadow, stored in one place. Move a slider and every cutout on the page changes."
      >
        <CutoutPlayground />
      </Section>

      <Section heading="The hero, taken apart" intro="It looks one of a kind, but it’s built from nine parts. These are the real ones, so go ahead and play with them.">
        <Parts />
      </Section>

      <Section heading="Five type styles, two weights" intro="If a page needs a sixth style, the page is probably the problem.">
        <ul className="space-y-20">
          {typeStyles.map((t) => (
            <li key={t.name} className="grid gap-5 md:grid-cols-[180px_1fr] md:items-baseline md:gap-20">
              <span className="text-small text-text-muted">{t.name}</span>
              <span className={`${t.className} text-text-primary`}>{t.sample}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section heading="The rules" intro="Each one is checked before every release. If one fails, the site doesn’t ship.">
        <ol className="max-w-[38em] list-decimal space-y-10 pl-20 text-body text-text-primary">
          {rules.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ol>
      </Section>

      <Section heading="Calls I made" intro="What I chose, and what I left out.">
        <div className="grid gap-30 md:grid-cols-2">
          {decisions.map((d) => (
            <div key={d.title}>
              <h3 className="text-body font-bold text-text-primary">{d.title}</h3>
              <p className="mt-5 text-body text-text-muted">{d.why}</p>
            </div>
          ))}
        </div>
        <p className="mt-40 text-body text-text-muted">
          Building with an agent?{" "}
          <a href="/design-system.json" className="text-text-primary underline decoration-accent underline-offset-4">
            Here are the tokens and rules as a file it can read
          </a>
          .
        </p>
      </Section>
    </div>
  );
}
