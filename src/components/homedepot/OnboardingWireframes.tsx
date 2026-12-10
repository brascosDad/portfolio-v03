"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { InteractiveCue } from "../interactive-cue";
import { PhoneFrame, ResponsivePhone } from "../phone-frame";

const DARK = "#2C2C2A";
const BUTTON_BG = "#696969";
const FIELD_BORDER = "#B4B2A9";
const MUTED = "#888780";

const fontStack: CSSProperties = { fontFamily: "var(--font-roboto)" };

function StatusBar() {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "6px 12px 4px",
        fontSize: "8px",
        color: DARK,
        opacity: 0.5,
      }}
    >
      <span style={{ fontWeight: 500 }}>9:41</span>
      <svg width="14" height="7" viewBox="0 0 14 7" fill="none" aria-hidden>
        <rect x="0.5" y="0.5" width="11" height="6" rx="1.2" stroke={DARK} strokeWidth="0.8" />
        <rect x="2" y="2" width="8" height="3" fill={DARK} />
        <rect x="12.2" y="2.5" width="1.2" height="2" rx="0.3" fill={DARK} />
      </svg>
    </div>
  );
}

function ScreenHeader({ title, subtext }: { title: string; subtext: string }) {
  return (
    <div style={{ marginBottom: "10px" }}>
      <div style={{ fontSize: "11px", fontWeight: 500, color: DARK, marginBottom: "3px" }}>{title}</div>
      <div style={{ fontSize: "9px", color: MUTED, lineHeight: 1.35 }}>{subtext}</div>
    </div>
  );
}

function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        fontSize: "8px",
        textTransform: "uppercase",
        letterSpacing: "0.04em",
        color: MUTED,
        marginBottom: "3px",
      }}
    >
      {children}
    </div>
  );
}

function InputField({ label, value, placeholder }: { label: string; value?: string; placeholder?: string }) {
  return (
    <div style={{ marginBottom: "7px" }}>
      <FieldLabel>{label}</FieldLabel>
      <div
        style={{
          border: `1px solid ${FIELD_BORDER}`,
          borderRadius: "4px",
          padding: "5px 7px",
          fontSize: "9px",
          color: value ? DARK : MUTED,
          minHeight: "18px",
          display: "flex",
          alignItems: "center",
        }}
      >
        {value ?? placeholder ?? ""}
      </div>
    </div>
  );
}

function TextareaField({ label, placeholder }: { label: string; placeholder: string }) {
  return (
    <div style={{ marginBottom: "7px" }}>
      <FieldLabel>{label}</FieldLabel>
      <div
        style={{
          border: `1px solid ${FIELD_BORDER}`,
          borderRadius: "4px",
          padding: "5px 7px",
          fontSize: "9px",
          color: MUTED,
          minHeight: "32px",
          lineHeight: 1.4,
        }}
      >
        {placeholder}
      </div>
    </div>
  );
}

function PrimaryButton({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        background: BUTTON_BG,
        color: "white",
        fontSize: "9px",
        fontWeight: 500,
        padding: "7px 0",
        borderRadius: "5px",
        textAlign: "center",
        marginTop: "4px",
      }}
    >
      {children}
    </div>
  );
}

function ProgressDots({ total, filled }: { total: number; filled: number }) {
  return (
    <div style={{ display: "flex", gap: "4px", justifyContent: "flex-start", marginBottom: "10px" }}>
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          style={{
            width: "5px",
            height: "5px",
            borderRadius: "50%",
            background: i < filled ? DARK : FIELD_BORDER,
          }}
        />
      ))}
    </div>
  );
}

function Checkbox({ label, checked, muted }: { label: string; checked?: boolean; muted?: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "6px",
        padding: "4px 0",
        fontSize: "9px",
        color: muted ? MUTED : DARK,
        fontStyle: muted ? "italic" : "normal",
      }}
    >
      {!muted && (
        <div
          style={{
            width: "10px",
            height: "10px",
            border: `1px solid ${checked ? DARK : FIELD_BORDER}`,
            borderRadius: "2px",
            background: checked ? DARK : "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {checked && (
            <svg width="6" height="6" viewBox="0 0 6 6" fill="none" aria-hidden>
              <path d="M1 3L2.5 4.5L5 1.5" stroke="white" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
      )}
      <span style={{ marginLeft: muted ? "16px" : 0 }}>{label}</span>
    </div>
  );
}

function NavBar() {
  const items = ["Home", "Search", "Saved", "Profile"];
  return (
    <div
      style={{
        borderTop: `1px solid ${FIELD_BORDER}`,
        display: "flex",
        padding: "6px 0 14px",
        marginTop: "auto",
      }}
    >
      {items.map((item, i) => (
        <div
          key={item}
          style={{
            flex: 1,
            textAlign: "center",
            fontSize: "7px",
            color: i === 0 ? DARK : MUTED,
            fontWeight: i === 0 ? 500 : 400,
            textTransform: "uppercase",
            letterSpacing: "0.04em",
          }}
        >
          {item}
        </div>
      ))}
    </div>
  );
}

function JobResults() {
  const jobs = [
    { title: "Electrician", company: "Reliable Heating & Air" },
    { title: "HVAC Technician", company: "Cool Air Solutions" },
    { title: "General Laborer", company: "Apex Contracting" },
  ];
  return (
    <>
      {jobs.map((job) => (
        <div
          key={job.title}
          style={{
            border: `1px solid ${FIELD_BORDER}`,
            borderRadius: "5px",
            padding: "7px 8px",
            marginBottom: "6px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "6px",
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: "9px", fontWeight: 500, color: DARK, lineHeight: 1.2 }}>{job.title}</div>
            <div
              style={{
                fontSize: "8px",
                color: MUTED,
                lineHeight: 1.3,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {job.company}
            </div>
          </div>
          <div
            style={{
              fontSize: "8px",
              border: `1px solid ${DARK}`,
              color: DARK,
              borderRadius: "3px",
              padding: "3px 7px",
              flexShrink: 0,
            }}
          >
            View
          </div>
        </div>
      ))}
    </>
  );
}


function SharedJobsScreen({ withProgressDots }: { withProgressDots?: { total: number; filled: number } }) {
  return (
    <>
      {withProgressDots && <ProgressDots total={withProgressDots.total} filled={withProgressDots.filled} />}
      <ScreenHeader title="Jobs near you" subtext="Marietta, GA" />
      <JobResults />
      <NavBar />
    </>
  );
}

// The wireframes are drawn small, 220 wide, and blown up to fill a real phone.
const SMALL = 220;
const SIZE = 390 / SMALL;
const STEP = 2600; // ms on each screen when nobody's tapping
const AWAY = 9000; // after a tap, how long it waits before walking on by itself

interface Flow {
  name: string;
  says: string;
  risk: string;
  benefit: string;
  screens: ReactNode[];
}

const FLOWS: Flow[] = [
  {
    name: "A. Ultra-short",
    says: "One screen to collect everything. Fastest path to jobs.",
    risk: "Results may feel generic without detailed profile data.",
    benefit: "Near-zero drop-off before the candidate sees value.",
    screens: [
      <>
        <ScreenHeader title="Get started" subtext="Tell us a bit about yourself." />
        <InputField label="Email" placeholder="you@example.com" />
        <InputField label="Password" placeholder="••••••••" />
        <TextareaField label="What are you good at?" placeholder="e.g. electrical wiring, HVAC install..." />
        <InputField label="Where are you based?" value="Marietta, GA" />
        <PrimaryButton>Find jobs →</PrimaryButton>
      </>,
      <SharedJobsScreen key="jobs" />,
    ],
  },
  {
    name: "B. Standard",
    says: "Four focused screens. Builds a stronger profile before results.",
    risk: "Higher drop-off before results.",
    benefit: "A richer profile from day one, and better job matching.",
    screens: [
      <>
        <ProgressDots total={4} filled={1} />
        <ScreenHeader title="Create your account" subtext="Step 1 of 3 before you see jobs." />
        <InputField label="Email" placeholder="you@example.com" />
        <InputField label="Password" placeholder="••••••••" />
        <PrimaryButton>Next</PrimaryButton>
      </>,
      <>
        <ProgressDots total={4} filled={2} />
        <ScreenHeader title="What's your trade?" subtext="Select all that apply." />
        <Checkbox label="Electrician" checked />
        <Checkbox label="Plumber" />
        <Checkbox label="HVAC" />
        <Checkbox label="Carpentry" />
        <Checkbox label="General Labor" />
        <Checkbox label="+ 18 more" muted />
        <PrimaryButton>Next</PrimaryButton>
      </>,
      <>
        <ProgressDots total={4} filled={3} />
        <ScreenHeader title="Tell us about your electrical work" subtext="Helps match you to the right jobs." />
        <InputField label="Years of experience" value="8 years" />
        <TextareaField label="What are you best at?" placeholder="e.g. commercial wiring, panel installs..." />
        <TextareaField label="What sets you apart?" placeholder="e.g. licensed in GA and TN..." />
        <PrimaryButton>Next</PrimaryButton>
      </>,
      <SharedJobsScreen key="jobs" withProgressDots={{ total: 4, filled: 4 }} />,
    ],
  },
];

// One flow in one phone. It walks itself through when nobody's touching it, and
// a tap steps it on. The screens slide in from the right, like the real thing.
function FlowPhone({ flow }: { flow: Flow }) {
  const [at, setAt] = useState(0);
  const [touched, setTouched] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const last = flow.screens.length - 1;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.4 });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wait = touched && Date.now() - touched < AWAY ? AWAY - (Date.now() - touched) : at === last ? STEP * 1.6 : STEP;
    const timer = setTimeout(() => setAt((n) => (n >= last ? 0 : n + 1)), wait);
    return () => clearTimeout(timer);
  }, [at, seen, touched, last]);

  const tap = () => {
    setTouched(Date.now());
    setAt((n) => (n >= last ? 0 : n + 1));
  };

  return (
    <figure className="m-0 flex w-full max-w-[340px] flex-col">
      <figcaption className="mb-20 text-small">
        <span className="block font-bold text-text-primary">{flow.name}</span>
        <span className="block text-text-muted">{flow.says}</span>
      </figcaption>
      <div ref={box}>
        <ResponsivePhone>
          {/* Tap the phone to step on; the button under it does the same by keyboard */}
          <div onClick={tap} className="block cursor-pointer text-left">
            <PhoneFrame>
              <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "white", ...fontStack }}>
                {flow.screens.map((screen, i) => (
                  <div
                    key={i}
                    aria-hidden={i !== at}
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      width: SMALL,
                      height: 780 / SIZE,
                      transform: `translateX(${(i - at) * 410}px) scale(${SIZE})`,
                      transformOrigin: "0 0",
                      transition: "transform .45s cubic-bezier(.3,.7,.3,1)",
                      background: "white",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <StatusBar />
                    <div style={{ padding: "16px 12px 0", display: "flex", flexDirection: "column", flex: 1 }}>{screen}</div>
                  </div>
                ))}
              </div>
            </PhoneFrame>
          </div>
        </ResponsivePhone>
      </div>
      <button type="button" onClick={tap} aria-label={`${flow.name}, ${at + 1} of ${last + 1}, next screen`} className="mx-auto mt-15 flex cursor-pointer items-center justify-center gap-10 rounded-full px-10 py-5 text-small text-text-muted">
        {flow.screens.map((_, i) => (
          <span key={i} aria-hidden="true" className={i === at ? "h-[8px] w-[20px] rounded-full bg-text-primary transition-all" : "h-[8px] w-[8px] rounded-full bg-text-primary opacity-25 transition-all"} />
        ))}
        <span className="ml-5 tabular-nums">{at + 1} of {last + 1}</span>
      </button>
      <dl className="raised mt-20 grid grid-cols-1 gap-15 p-15 text-small">
        <div className="flex gap-10">
          <dt className="flex shrink-0 items-start gap-5 font-bold text-text-primary">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-accent"><path d="M12 3.5 22 20.5H2L12 3.5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><path d="M12 10v4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><circle cx="12" cy="17.3" r="1.2" fill="currentColor" /></svg>
            Risk
          </dt>
          <dd className="text-text-muted">{flow.risk}</dd>
        </div>
        <div className="flex gap-10 border-t border-text-primary/10 pt-15">
          <dt className="flex shrink-0 items-start gap-5 font-bold text-text-primary">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="2" /><path d="m7.5 12.3 3 3 6-6.3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Benefit
          </dt>
          <dd className="text-text-muted">{flow.benefit}</dd>
        </div>
      </dl>
    </figure>
  );
}

export function OnboardingWireframes() {
  return (
    <section className="my-40">
      <div className="mb-20 text-eyebrow uppercase text-text-secondary">Early competing prototypes: onboarding</div>
      <div className="cutout px-20 pt-80 pb-40 md:px-40 md:pt-100 md:pb-50">
        <InteractiveCue />
        <div className="relative flex flex-col items-center gap-60 md:flex-row md:items-start md:justify-center md:gap-60">
          {FLOWS.map((flow) => <FlowPhone key={flow.name} flow={flow} />)}
        </div>
      </div>
    </section>
  );
}
