"use client";

import { useState } from "react";
import { CaseHood } from "../case-hood";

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

export function YearsHood() {
  const [picked, setPicked] = useState("");
  const [open, setOpen] = useState(false);

  return (
    <CaseHood
      open={open}
      onToggle={() => {
        if (open) setPicked("");
        setOpen(!open);
      }}
      lid={
        <>
          <h4 className="text-h2 text-text-primary">You need an electrician. Who do you call?</h4>
          <div className="mt-20 grid gap-15 md:grid-cols-2">
            {PEOPLE.map(({ id, name }) => (
              <button
                key={id}
                type="button"
                className="raised cursor-pointer p-20 text-left transition-transform hover:-translate-y-[3px]"
                onClick={() => {
                  setPicked(id);
                  setOpen(true);
                }}
              >
                <span className="block text-body font-bold text-text-primary">{name}</span>
                <span className="mt-5 block text-body text-text-muted">Electrical, painting</span>
                <span className="block text-body text-text-muted">10 years of experience</span>
                <span className="mt-15 block text-body font-bold text-accent">Call {name}</span>
              </button>
            ))}
          </div>
          <p className="mt-15 text-small text-text-secondary">Made-up people. Real decision.</p>
        </>
      }
    >
      <h4 className="text-h2">{RESULT[picked] ?? "Same profile. Two different people."}</h4>
      <div className="mt-20 grid gap-20 md:grid-cols-2 md:gap-40">
        {PEOPLE.map(({ id, name, trades }) => (
          <div key={id}>
            <p className="text-body font-bold">{name}</p>
            {trades.map((t) => (
              <div key={t.name} className="mt-10">
                <p className="flex justify-between text-small"><span>{t.name}</span><span>{t.label}</span></p>
                <div className="case-hood-bar"><span data-main={t.name === "Electrical" || undefined} style={{ "--years": t.years / 10 } as React.CSSProperties} /></div>
              </div>
            ))}
          </div>
        ))}
      </div>
      <dl className="mt-30 grid gap-20 md:grid-cols-3 md:gap-30">
        {NOTES.map(({ title, body }) => (
          <div key={title}>
            <dt className="text-small font-bold">{title}</dt>
            <dd className="mt-5 text-small">{body}</dd>
          </div>
        ))}
      </dl>
    </CaseHood>
  );
}
