"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { span, useClock } from "../use-clock";
import { DeviceFrame } from "../device-frame";
import { useChoice } from "@/lib/use-choice";

// Autotrader's Filters sheet on the phone, rebuilt from the recording so it stays sharp.
// It scrolls all the way down, past every group, and back up: make and model, the
// filters that actually led to a sale, sit in the middle of all of it.
const C = {
  page: "#ffffff", text: "#2b2b2b", soft: "#5c5c5c", faint: "#a3a3a3", line: "#e2e2e2", field: "#c9c9c9",
  navy: "#012169", button: "#0a3a96", chevron: "#d4451c", tabOn: "#f4f6fa", mark: "#fff1a8",
  font: "var(--font-roboto), Roboto, 'Helvetica Neue', sans-serif",
};
const W = 390, H = 844;
const BAR = 47, HEAD = 56, FOOT = 84;
const LOOP = 18;
const T = { down: 1.2, bottom: 10.2, up: 11.6, top: 15.6 };

type Row = string | [string, string]; // label, or label and count
const n = (s: string): [string, string] => [s.replace(/ \(.*/, ""), s.match(/\((.*)\)/)?.[1] ?? ""];
const rows = (s: string) => s.split("|").map(n);

const COLORS: [string, string, string][] = [
  ["Beige", "240", "#efeedd"], ["Black", "18,160", "#111"], ["Blue", "6,963", "#1f3fe0"], ["Brown", "451", "#a3352b"],
  ["Burgundy", "277", "#6e0f1c"], ["Charcoal", "67", "#36383b"], ["Gold", "240", "#f2c700"], ["Gray", "18,200", "#7d7d7d"],
  ["Green", "1,634", "#1f8a2c"], ["Off White", "1,692", "#f6f4ee"], ["Orange", "308", "#f08a00"], ["Pink", "3", "#f5b5c8"],
  ["Purple", "57", "#6b1d8f"], ["Red", "5,169", "#e01b1b"], ["Silver", "6,399", "#c3c5c8"], ["Tan", "323", "#c9a77a"],
  ["Turquoise", "65", "#3fd3c8"], ["White", "23,489", "#fff"], ["Yellow", "173", "#f4e400"],
];

function Group({ title, children, marked }: { title: string; children: React.ReactNode; marked?: number }) {
  return (
    <section data-marked={marked !== undefined || undefined} style={{ position: "relative", borderBottom: `1px solid ${C.line}`, padding: "22px 0 24px" }}>
      {marked !== undefined && (
        <div style={{ position: "absolute", inset: "6px -10px", borderRadius: 8, background: C.mark, opacity: marked, transform: `scale(${0.97 + marked * 0.03})` }} />
      )}
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 16, fontWeight: 700, color: C.text, marginBottom: 16 }}>
        {title}
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 9.5 7 4.5l5 5" stroke={C.chevron} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <div style={{ position: "relative" }}>{children}</div>
    </section>
  );
}

function Box({ on, off }: { on?: boolean; off?: boolean }) {
  return (
    <span style={{ width: 18, height: 18, flexShrink: 0, borderRadius: 3, border: `1.5px solid ${off ? "#cfcfcf" : on ? C.navy : "#6f6f6f"}`, background: on ? C.navy : off ? "#f2f2f2" : "#fff", display: "grid", placeItems: "center" }}>
      {on && <svg width="12" height="12" viewBox="0 0 12 12"><path d="m2.5 6.2 2.3 2.3 4.7-5" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" /></svg>}
    </span>
  );
}

function Checks({ items, info = [], swatches }: { items: Row[]; info?: number[]; swatches?: string[] }) {
  return (
    <div style={{ display: "grid", gap: swatches ? 14 : 9 }}>
      {items.map((r, i) => {
        const [label, count] = typeof r === "string" ? [r, ""] : r;
        const off = count === "0";
        return (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, color: off ? C.faint : C.soft }}>
            <Box off={off} />
            <span>{label}{count && ` (${count})`}</span>
            {info.includes(i) && <svg width="13" height="13" viewBox="0 0 13 13"><circle cx="6.5" cy="6.5" r="5.6" stroke="#2a62c9" fill="none" /><path d="M6.5 5.8v3.4M6.5 3.9v.1" stroke="#2a62c9" strokeWidth="1.3" strokeLinecap="round" /></svg>}
            {swatches && <span style={{ marginLeft: "auto", width: 15, height: 15, borderRadius: 8, background: swatches[i], boxShadow: "inset 0 0 0 1px rgb(0 0 0 / .12)" }} />}
          </div>
        );
      })}
    </div>
  );
}

function Select({ label, value, small }: { label?: string; value: string; small?: boolean }) {
  return (
    <div style={{ flex: 1, height: 48, border: `1px solid ${C.field}`, borderRadius: 4, padding: "0 16px", display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 16, color: C.text }}>
      <span style={{ display: "grid" }}>
        {label && <span style={{ fontSize: 11, color: C.soft, lineHeight: "13px" }}>{label}</span>}
        <span style={{ lineHeight: small ? "18px" : "20px" }}>{value}</span>
      </span>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="m2.5 5 4.5 4.5L11.5 5" stroke={C.text} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );
}

function Field({ label, value, grey }: { label: string; value: string; grey?: boolean }) {
  return (
    <label style={{ flex: 1, display: "grid", gap: 8, fontSize: 15, color: C.soft }}>
      {label}
      <span style={{ height: 48, border: `1px solid ${C.field}`, borderRadius: 4, padding: "0 16px", display: "flex", alignItems: "center", fontSize: 15, color: grey ? C.soft : C.text }}>{value}</span>
    </label>
  );
}

function Tabs({ a, b }: { a: string; b: string }) {
  return (
    <div style={{ display: "flex", height: 32, fontSize: 13, marginBottom: 14 }}>
      <span style={{ flex: 1, display: "grid", placeItems: "center", border: `1.5px solid ${C.navy}`, borderRadius: "3px 0 0 3px", fontWeight: 700, color: C.navy, background: C.tabOn }}>{a}</span>
      <span style={{ flex: 1, display: "grid", placeItems: "center", border: `1px solid ${C.field}`, borderLeft: 0, borderRadius: "0 3px 3px 0", color: C.soft, background: "#f4f4f4" }}>{b}</span>
    </div>
  );
}

const Sub = ({ children }: { children: React.ReactNode }) => (
  <div style={{ fontSize: 14, fontWeight: 700, color: C.soft, margin: "18px 0 10px" }}>{children}</div>
);
const Link = ({ children }: { children: React.ReactNode }) => (
  <div style={{ marginTop: 16, fontSize: 15, color: "#2a62c9" }}>{children}</div>
);

function Sheet({ marked }: { marked: number }) {
  return (
    <div style={{ padding: "0 17px" }}>
      <Group title="Location & Delivery">
        <div style={{ display: "flex", gap: 16 }}>
          <label style={{ flex: 1.4, display: "grid", gap: 8, fontSize: 15, color: C.soft }}>Distance<Select value="50 Miles" /></label>
          <Field label="ZIP Code" value="30301" />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, fontSize: 15, color: C.soft }}><Box on />Include all deliverable cars</div>
      </Group>
      <Group title="Year">
        <div style={{ display: "flex", gap: 16 }}><Select label="Min Year" value="Any" small /><Select label="Max Year" value="Any" small /></div>
      </Group>
      <Group title="Price & Payments">
        <Tabs a="Price" b="Payment" />
        <div style={{ display: "flex", gap: 8 }}><Field label="Min Price" value="$734" grey /><Field label="Max Price" value="$1,500,826" grey /></div>
        <Sub>Price Rating</Sub>
        <Checks items={rows("Good Price (8,513)|Great Price (11,180)")} />
      </Group>
      <Group title="Make, Model & Trim" marked={marked}>
        <div style={{ fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 10 }}>Vehicle 1</div>
        <Select value="Any Make" />
      </Group>
      <Group title="Mileage"><Select label="Mileage" value="Any" small /></Group>
      <Group title="Condition">
        <Checks items={rows("New (47,369)|Used (39,278)|Manufacturer Certified (3,632)|Third-Party Certified (318)")} info={[2, 3]} />
      </Group>
      <Group title="Color">
        <Tabs a="Exterior" b="Interior" />
        <Checks items={COLORS.map(([l, c]) => [l, c])} swatches={COLORS.map((c) => c[2])} />
      </Group>
      <Group title="Drive Type"><Checks items={rows("AWD/4WD (44,106)|Front Wheel Drive (28,166)|Rear Wheel Drive (13,689)")} /></Group>
      <Group title="Body Style">
        <Checks items={rows("Convertible (1,243)|Coupe (2,196)|Hatchback (2,467)|Sedan (14,788)|SUV / Crossover (45,804)|Truck (16,420)|Van / Minivan (3,432)|Wagon (173)")} />
        <Link>Shop commercial vehicles</Link>
      </Group>
      <Group title="Vehicle History">
        <Checks items={rows("No Accidents (76,374)|Single Owner (69,799)|Clean Title (86,331)|No Frame Damage (85,769)|Free Report (8,234)")} />
      </Group>
      <Group title="Features">
        <Sub>Exterior Features</Sub>
        <Checks items={rows("Keyless Entry (83,484)|Premium Wheels (76,929)|Roof Rack (9,832)|Trailer Hitch (24,505)|Dual Rear Wheels (824)")} />
        <Sub>Other Features</Sub>
        <Checks items={rows("Disability Equipped (6)")} />
        <Sub>Technology Features</Sub>
        <Checks items={rows("Android Auto (69,700)|Apple CarPlay (70,211)|Bluetooth, Hands-Free (82,676)|Cruise Control (83,998)|DVD Player (2,417)|Navigation (45,462)|Portable Audio Connection (53,856)|Premium Audio (41,882)|Satellite Radio (72,978)|Steering Wheel Controls (81,207)|Remote Engine Start (50,293)|Adaptive Cruise Control (54,265)|Heads Up Display (12,855)|Rain Sensing Wipers (38,313)|Keyless Start (68,368)|Automatic Parking (56,597)|WiFi Hotspot (48,566)")} />
        <Sub>Interior Features</Sub>
        <Checks items={rows("3rd Row Seats (15,849)|Heated Seats (60,051)|Leather Seats (34,924)|Sunroof (38,141)")} />
        <Sub>Safety Features</Sub>
        <Checks items={rows("Backup Camera (81,113)|Night Vision (406)|Lane Departure Warning (64,334)|Blind Spot Monitor (66,274)|Cross Traffic Alert (54,399)|Brake Assist (84,114)|Security System (84,366)")} />
      </Group>
      <Group title="Fuel Type">
        <Checks items={rows("Electric (3,549)|Gasoline (71,045)|Hybrid (7,301)|Plug-in Hybrid (1,410)|Diesel (4,173)|Hydrogen (0)")} />
        <Link>Types of Electric Vehicles</Link>
      </Group>
      <Group title="Fuel Economy"><Select label="Fuel Economy" value="Any" small /></Group>
      <Group title="Transmission"><Checks items={rows("Automatic (85,313)|Manual (978)")} /></Group>
      <Group title="Cylinders">
        <Checks items={rows("3 Cylinder (3,104)|4 Cylinder (36,610)|5 Cylinder (69)|6 Cylinder (22,496)|8 Cylinder (12,709)|10 Cylinder (52)|12 Cylinder (137)|16 Cylinder (0)|Rotary Engine (1)")} />
      </Group>
      <Group title="Engine Displacement">
        <Checks items={rows("1.0 - 1.9L (9,476)|2.0 - 2.9L (38,398)|3.0 - 3.9L (20,490)|4.0 - 4.9L (2,605)|5.0 - 5.9L (5,058)|6.0 - 6.9L (6,696)|7.0 - 7.9L (246)|8.0 - 8.9L (0)")} />
      </Group>
    </div>
  );
}

function Screen({ t, mark }: { t: number; mark: boolean }) {
  const body = useRef<HTMLDivElement>(null);
  const [far, setFar] = useState(3200);
  const [make, setMake] = useState(0);
  useLayoutEffect(() => {
    const el = body.current;
    if (!el) return;
    setFar(Math.max(0, el.scrollHeight - (H - BAR - HEAD - FOOT)));
    setMake((el.querySelector("[data-marked]") as HTMLElement | null)?.offsetTop ?? 0);
  }, []);
  // Marked: on the way back up it stops on make and model and lights them up, then
  // settles back to the top before the loop starts again
  const stop = mark ? Math.max(0, make - 120) : 0;
  const y = mark
    ? span(t, T.down, T.bottom) * far - span(t, T.up, T.top) * (far - stop) - span(t, LOOP - 1, LOOP - 0.1) * stop
    : (span(t, T.down, T.bottom) - span(t, T.up, T.top)) * far;
  const marked = mark ? span(t, T.top - 0.2, T.top + 0.4) * (1 - span(t, LOOP - 1.2, LOOP - 0.7)) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, background: C.page, fontFamily: C.font, color: C.text, overflow: "hidden" }}>
      <div style={{ height: BAR, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "4px 30px 0 36px", fontSize: 16, fontWeight: 600 }}>
        9:41
        <svg width="66" height="12" viewBox="0 0 66 12" fill={C.text}><rect x="0" y="7" width="3" height="5" rx="1" /><rect x="5" y="5" width="3" height="7" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="1" width="3" height="11" rx="1" /><path d="M31 3.5a8 8 0 0 1 10 0l-1.3 1.5a6 6 0 0 0-7.4 0zM33.3 6.2a4.5 4.5 0 0 1 5.4 0L36 9.5z" /><rect x="44.5" y="1.5" width="19" height="9" rx="2.5" fill="none" stroke={C.text} /><rect x="46.5" y="3.5" width="14" height="5" rx="1" /></svg>
      </div>
      <div style={{ height: HEAD, display: "grid", placeItems: "center", borderBottom: `1px solid ${C.line}`, fontSize: 18, fontWeight: 700, position: "relative", zIndex: 1, background: C.page }}>
        Filters
        <svg style={{ position: "absolute", right: 22, top: 20 }} width="16" height="16" viewBox="0 0 16 16"><path d="m2 2 12 12M14 2 2 14" stroke={C.soft} strokeWidth="1.6" strokeLinecap="round" /></svg>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: BAR + HEAD, bottom: FOOT, overflow: "hidden" }}>
        <div ref={body} style={{ transform: `translateY(${-y}px)` }}><Sheet marked={marked} /></div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: FOOT, borderTop: `1px solid ${C.line}`, background: C.page, padding: "16px 17px 0" }}>
        <div style={{ height: 46, borderRadius: 4, background: C.button, color: "#fff", display: "grid", placeItems: "center", fontSize: 16, fontWeight: 700 }}>See 86,647 Results</div>
      </div>
    </div>
  );
}

export function FilterScroll({ video }: { video?: string }) {
  const how = useChoice("--at-data", "rebuilt");
  if (how === "video" && video) return <video autoPlay muted loop playsInline className="h-[420px] w-auto max-w-full object-contain md:h-[560px]" src={video} />;
  return <Rebuilt mark={how === "marked"} />;
}

function Rebuilt({ mark }: { mark: boolean }) {
  const [ref, t] = useClock(LOOP, mark ? T.top + 1 : 0);
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.7);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / W);
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return (
    <div ref={ref} className="w-[260px] md:w-[300px]" role="img" aria-label="Autotrader's filter sheet scrolls past every group and back: make and model are buried in the middle">
      <DeviceFrame kind="phone" island>
        <div ref={box} style={{ position: "relative", width: "100%", aspectRatio: `${W} / ${H}`, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
            <Screen t={t} mark={mark} />
          </div>
        </div>
      </DeviceFrame>
    </div>
  );
}
