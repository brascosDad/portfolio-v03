"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { ARTISTS } from "./reel/data";

// The same question, two ways. Made-up artists; the times are real.
const FREE = "ivy"; // the one artist who can play
const DAYS = ["Feb 28", "Mar 1", "Mar 2"];
const PER_SHEET = 52; // seconds: 13 minutes, spread across 15 spreadsheets
const PLACES = ["New York", "Memphis", "Atlanta", "Chicago", "Detroit", "Los Angeles", "Seattle", "Denver"];

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

// Who's where each night. Only one artist has the night open.
const where = (artist: number, day: number) => {
  if (ARTISTS[artist].id === FREE && day === 1) return "";
  if (day !== 1 && (artist * 7 + day * 3) % 5 < 2) return "";
  return PLACES[(artist * 3 + day) % PLACES.length];
};

export function BookingSheet() {
  const [fresh, setFresh] = useState(false); // the new way
  const [seen, setSeen] = useState<number[]>([]);
  const [at, setAt] = useState(-1);
  const [booked, setBooked] = useState(false);
  const found = at >= 0 && ARTISTS[at].id === FREE;

  const restart = () => {
    setFresh(false);
    setSeen([]);
    setAt(-1);
    setBooked(false);
  };

  return (
    <div className="raised mb-30 p-20 md:p-40">
      <div className="flex items-start justify-between gap-20">
        <div>
          <p className="text-small text-text-muted">An email from The Blue Heron</p>
          <p className="text-h2 text-text-primary">“Is anyone free on March 1?”</p>
        </div>
        <p className="shrink-0 text-right" aria-live="polite">
          <span className={clsx("block text-h1 tabular-nums", fresh ? "text-accent" : "text-text-primary")}>
            {fresh ? clock(booked ? 70 : 0) : clock(Math.min(780, seen.length * PER_SHEET))}
          </span>
          <span className="text-small text-text-muted">Ben’s time</span>
        </p>
      </div>

      {!fresh && (
        <>
          <p className="mt-30 text-body text-text-primary">The old way: one spreadsheet per artist. Start opening them.</p>
          <div className="mt-20 flex flex-wrap gap-5">
            {ARTISTS.map((a, i) => (
              <button
                key={a.id}
                type="button"
                aria-pressed={i === at}
                className={clsx(
                  "cursor-pointer rounded-sm border px-15 py-10 text-small",
                  i === at ? "border-text-primary bg-text-primary text-bg-primary" : "border-border text-text-primary hover:border-text-primary",
                  i !== at && seen.includes(i) && "opacity-40",
                )}
                onClick={() => {
                  setAt(i);
                  if (!seen.includes(i)) setSeen([...seen, i]);
                }}
              >
                {a.name}
              </button>
            ))}
          </div>
          <div className="mt-20 flex min-h-[90px] flex-wrap items-center justify-between gap-20 rounded-sm bg-bg-secondary p-20">
            <p className="text-body text-text-primary" aria-live="polite">
              {at < 0 ? "Nothing open yet." : found ? `${ARTISTS[at].name} is free. It took ${seen.length} ${seen.length === 1 ? "spreadsheet" : "spreadsheets"}.` : `${ARTISTS[at].name} is in ${where(at, 1)}.`}
            </p>
            <button type="button" className="cursor-pointer rounded-sm bg-accent px-20 py-10 text-body font-bold text-bg-primary hover:bg-accent-hover" onClick={() => setFresh(true)}>
              Show me the new way
            </button>
          </div>
          <p className="mt-10 text-small text-text-muted">Sped up. It really took 13 minutes, 10 to 15 times a day.</p>
        </>
      )}

      {fresh && (
        <>
          <p className="mt-30 text-body text-text-primary">
            {booked ? "Booked, and the contract’s filled in. From 13 minutes to 1:10." : "The new way: everyone on one sheet. Tap the open night."}
          </p>
          <table className="mt-20 w-full table-fixed border-collapse text-left text-small">
            <thead>
              <tr>
                <th className="pb-5 font-normal text-text-muted">Artist</th>
                {DAYS.map((d, day) => <th key={d} className={clsx("pb-5 pl-10", day === 1 ? "font-bold text-text-primary" : "hidden font-normal text-text-muted md:table-cell")}>{d}</th>)}
              </tr>
            </thead>
            <tbody>
              {ARTISTS.map((a, i) => (
                <tr key={a.id} className="border-t border-border">
                  <th scope="row" className="truncate py-5 pr-10 font-normal text-text-primary">{a.name}</th>
                  {DAYS.map((d, day) => {
                    const place = where(i, day);
                    if (day === 1 && !place) return (
                      <td key={d} className="p-0">
                        <button
                          type="button"
                          disabled={booked}
                          className={clsx("w-full rounded-sm px-10 py-5 text-left font-bold text-bg-primary", booked ? "bg-text-primary" : "cursor-pointer bg-accent hover:bg-accent-hover")}
                          onClick={() => setBooked(true)}
                        >
                          {booked ? "Booked" : "Open"}
                        </button>
                      </td>
                    );
                    return <td key={d} className={clsx("truncate py-5 pl-10", day === 1 ? "text-text-primary" : "hidden text-text-muted md:table-cell")}>{place}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <button type="button" className="mt-20 cursor-pointer text-small text-text-primary underline decoration-accent underline-offset-4" onClick={restart}>Start over</button>
        </>
      )}
    </div>
  );
}
