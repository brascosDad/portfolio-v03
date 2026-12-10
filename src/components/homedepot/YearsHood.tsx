"use client";

import { useEffect, useRef, useState } from "react";
import { CaseHood } from "../case-hood";
import { InteractiveCue } from "../interactive-cue";
import { PhoneFrame, ResponsivePhone } from "../phone-frame";
import { ConceptScreen } from "./ConceptScreens";
import { useChoice } from "@/lib/use-choice";

// Made-up people. The decision is real.
const PEOPLE = [
  { id: "sam", name: "Sam", trades: [{ name: "Electrical", years: 9, label: "9 years" }, { name: "Painting", years: 1, label: "1 year" }] },
  { id: "alex", name: "Alex", trades: [{ name: "Electrical", years: 0.5, label: "6 months" }, { name: "Painting", years: 9.5, label: "9½ years" }] },
];

const RESULT: Record<string, string> = {
  sam: "You called Sam. Good guess, but it was a guess.",
  alex: "You called Alex, who has six months of electrical.",
};

const NOTES = [
  { title: "What I designed", body: "Years of experience for each trade. We tested it in a prototype." },
  { title: "What stopped it", body: "An outside company hosted the service, and didn’t want to add a new field to every trade." },
  { title: "What shipped", body: "One number for the whole person. I still think it was a miss." },
];

// A black bar over a fact, until it's lifted
function Redact({ shown, delay = 0, children }: { shown: boolean; delay?: number; children: React.ReactNode }) {
  return (
    <span className="relative inline-block">
      {children}
      <span aria-hidden="true" className="absolute -inset-x-[2px] inset-y-0 origin-right bg-text-primary transition-transform duration-500" style={{ transform: shown ? "scaleX(0)" : "scaleX(1)", transitionDelay: `${delay}s` }} />
    </span>
  );
}

function Question({ onPick }: { onPick: (id: string) => void }) {
  return (
    <>
      <h4 className="text-h2 text-text-primary">You need an electrician. Who do you call?</h4>
      <div className="mt-20 grid gap-15 md:grid-cols-2">
        {PEOPLE.map(({ id, name }) => (
          <button key={id} type="button" className="raised cursor-pointer p-20 text-left transition-transform hover:-translate-y-[3px]" onClick={() => onPick(id)}>
            <span className="block text-body font-bold text-text-primary">{name}</span>
            <span className="mt-5 block text-body text-text-muted">Electrical, painting</span>
            <span className="block text-body text-text-muted">10 years of experience</span>
            <span className="mt-15 block text-body font-bold text-accent">Call {name}</span>
          </button>
        ))}
      </div>
    </>
  );
}

// What happened, with each fact optionally behind a black bar
function Answer({ picked, shown = true }: { picked: string; shown?: boolean }) {
  return (
    <>
      <h4 className="text-h2">{RESULT[picked] ?? "Same profile. Two different people."}</h4>
      <div className="mt-20 grid gap-20 md:grid-cols-2 md:gap-40">
        {PEOPLE.map(({ id, name, trades }, p) => (
          <div key={id}>
            <p className="text-body font-bold">{name}</p>
            {trades.map((t, k) => (
              <div key={t.name} className="mt-10">
                <p className="flex justify-between text-small"><span>{t.name}</span><Redact shown={shown} delay={0.1 + p * 0.25 + k * 0.1}><span>{t.label}</span></Redact></p>
                <div className="case-hood-bar"><span data-main={t.name === "Electrical" || undefined} style={{ "--years": shown ? t.years / 10 : 0 } as React.CSSProperties} /></div>
              </div>
            ))}
          </div>
        ))}
      </div>
      <dl className="mt-30 grid gap-20 md:grid-cols-3 md:gap-30">
        {NOTES.map(({ title, body }, i) => (
          <div key={title}>
            <dt className="text-small font-bold">{title}</dt>
            <dd className="mt-5 text-small"><Redact shown={shown} delay={0.7 + i * 0.2}>{body}</Redact></dd>
          </div>
        ))}
      </dl>
    </>
  );
}

const CONCEPTS = [
  { id: "a", name: "A. One number", says: "Total years, for the whole person.", perTrade: false },
  { id: "b", name: "B. Years per trade", says: "How long they've done each kind of work.", perTrade: true },
];

// You pick the screen that would help you hire. Then the page steps back and the
// story comes forward: which one I designed, why it didn't ship, and what did.
function Concepts() {
  const [chose, setChose] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (chose && !d.open) d.showModal();
    if (!chose && d.open) d.close();
  }, [chose]);

  return (
    <div className="cutout px-20 pt-80 pb-40 md:px-40 md:pt-100 md:pb-50">
      <InteractiveCue hint="Pick the screen that helps you hire" />
      <h4 className="relative text-h2 text-text-primary">You need an electrician. Which screen helps you choose?</h4>
      <p className="relative mt-10 text-body text-text-muted">Same two people on both. Tap them, then pick a screen.</p>
      <div className="relative mt-40 flex flex-col items-center gap-60 md:flex-row md:items-start md:justify-center">
        {CONCEPTS.map((c) => (
          <figure key={c.id} className="m-0 flex w-full max-w-[340px] flex-col">
            <figcaption className="mb-20 text-small">
              <span className="block font-bold text-text-primary">{c.name}</span>
              <span className="block text-text-muted">{c.says}</span>
            </figcaption>
            <ResponsivePhone>
              <PhoneFrame><ConceptScreen perTrade={c.perTrade} /></PhoneFrame>
            </ResponsivePhone>
            <button type="button" onClick={() => setChose(c.id)} className="mt-30 cursor-pointer rounded-sm bg-text-primary px-20 py-15 text-body font-bold text-bg-primary transition-transform hover:-translate-y-[2px]">
              This one helps me pick
            </button>
          </figure>
        ))}
      </div>

      <dialog ref={dialog} className="years-story" onClose={() => setChose("")} aria-labelledby="years-story-title">
        <div className="raised max-w-[640px] p-30 md:p-50">
          <p className="text-eyebrow uppercase text-text-secondary">{chose === "b" ? "You picked B" : "You picked A"}</p>
          <h4 id="years-story-title" className="mt-10 text-h2 text-text-primary">
            {chose === "b" ? "So did I. B is what I designed." : "A is what shipped. I designed B."}
          </h4>
          <p className="mt-15 text-body text-text-muted">
            Sam and Alex both have ten years. Sam has nine of them as an electrician. Alex has six months, and mostly paints.
          </p>
          <dl className="mt-30 grid gap-20 md:grid-cols-3 md:gap-30">
            {NOTES.map(({ title, body }) => (
              <div key={title}>
                <dt className="text-small font-bold text-text-primary">{title}</dt>
                <dd className="mt-5 text-small text-text-muted">{body}</dd>
              </div>
            ))}
          </dl>
          <button type="button" autoFocus onClick={() => setChose("")} className="mt-40 cursor-pointer text-body font-bold text-accent">
            Back to the case study
          </button>
        </div>
      </dialog>
    </div>
  );
}

// Four ways to show it, chosen in Tweak: pick a concept (default), the hood, a redacted
// file, or plain
export function YearsHood() {
  const [picked, setPicked] = useState("");
  const [open, setOpen] = useState(false);
  const how = useChoice("--didnt-ship", "concepts");

  if (how === "concepts") return <Concepts />;

  if (how === "plain") {
    return (
      <div className="cutout p-20 md:p-40">
        <Question onPick={setPicked} />
        <div className="years-file mt-40 border-t border-text-primary/15 pt-30"><Answer picked={picked} /></div>
      </div>
    );
  }

  if (how === "redacted") {
    return (
      <div className="cutout p-20 md:p-40">
        <Question onPick={setPicked} />
        <div className="years-file mt-40 rounded-md bg-bg-primary p-20 md:p-30">
          <p className="text-eyebrow uppercase text-text-secondary">Decision record · Path to Pro · {picked ? "declassified" : "redacted"}</p>
          <div className="mt-15"><Answer picked={picked} shown={!!picked} /></div>
          {!picked && <button type="button" className="mt-20 cursor-pointer text-small font-bold text-accent" onClick={() => setPicked("none")}>Lift the bars</button>}
        </div>
      </div>
    );
  }

  return (
    <CaseHood
      open={open}
      onToggle={() => {
        if (open) setPicked("");
        setOpen(!open);
      }}
      lid={
        <>
          <Question onPick={(id) => { setPicked(id); setOpen(true); }} />
          <p className="mt-15 text-small text-text-secondary">Made-up people. Real decision.</p>
        </>
      }
    >
      <Answer picked={picked} />
    </CaseHood>
  );
}
