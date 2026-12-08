"use client";

import { useEffect, useRef } from "react";
import { hero } from "@/data/hero";
import { clamp, mix, type Scrubbed } from "@/lib/motion";
import { readToken, TOKENS_CHANGED } from "@/lib/tokens";
import { GuitarToBoat } from "./guitar-to-boat";
import { NotebookRings } from "./notebook-rings";
import { Window } from "./window";

const IN = 0.42; // Wheelhouse and the second window have arrived
const PLAY = 0.25; // the guitar starts

// Two windows. Work is the main one: it opens alone, with the greeting in the
// middle. Scrolling brings Wheelhouse up into it, and the play window up under
// it. Then, with the words still, the guitar turns into the boat. On phones and
// short windows nothing is pinned; the play window runs as it scrolls through.
export function Hero() {
  const section = useRef<HTMLElement>(null);
  const cafe = useRef<HTMLImageElement>(null);
  const rings = useRef<Scrubbed>(null);
  const jam = useRef<Scrubbed>(null);

  useEffect(() => {
    const root = section.current;
    if (!root) return;
    const $ = (s: string) => root.querySelector<HTMLElement>(s)!;
    const bento = $(".hero-bento");
    const greeting = $(".hero-greeting");
    const list = $(".hero-list");
    const jamBox = $(".hero-jam");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const pinned = matchMedia("(min-width: 768px) and (min-height: 720px)");

    const progress = () => {
      if (still.matches) return 1;
      if (!pinned.matches) {
        const { top } = jamBox.getBoundingClientRect();
        return clamp((innerHeight * 0.8 - top) / (innerHeight * 0.6));
      }
      const track = root.closest<HTMLElement>("[data-hero-track]");
      const runway = track?.querySelector<HTMLElement>(".hero-runway")?.offsetHeight ?? 0;
      return track ? clamp(-track.getBoundingClientRect().top / Math.max(1, runway)) : 0;
    };

    let g = { room: 0, gap: 0, play: 0, block: 0 };
    const measure = () => {
      const room = bento.clientHeight;
      const gap = parseFloat(getComputedStyle(bento).rowGap) || 0;
      const block = list.offsetTop + list.offsetHeight - greeting.offsetTop;
      const play = Math.min(room * readToken("--hero-row"), room - gap - block - 60);
      g = { room, gap, play, block };
    };

    let last = -1;
    const draw = (p: number) => {
      last = p;
      if (pinned.matches) {
        const k = clamp(p / IN);
        const work = g.room - k * (g.play + g.gap);
        bento.style.setProperty("--work", `${work}px`);
        bento.style.setProperty("--play", `${g.play}px`);
        // Starts just below the bottom of the screen, however tall that is.
        const offscreen = Math.max(40, innerHeight - root.offsetHeight + 40);
        jamBox.style.transform = `translateY(${(1 - k) * offscreen}px)`;
        // The greeting starts centered on its own; Wheelhouse starts below the edge.
        const alone = (g.block - greeting.offsetHeight) / 2;
        const below = (g.room - g.block) / 2 + list.offsetHeight + 20;
        greeting.style.transform = `translateY(${(1 - k) * alone}px)`;
        list.style.transform = `translateY(${(1 - k) * below}px)`;
      } else {
        greeting.style.transform = list.style.transform = jamBox.style.transform = "";
      }
      rings.current?.draw(p);
      jam.current?.draw(pinned.matches ? clamp((p - PLAY) / (1 - PLAY)) : p);
    };
    // No easing between the scroll and the page: they move as one.
    const follow = () => {
      const p = progress();
      if (p !== last) draw(p);
    };
    const remeasure = () => {
      measure();
      draw(progress());
    };

    const photo = cafe.current;
    remeasure();
    document.fonts?.ready.then(remeasure);
    photo?.addEventListener("load", remeasure);
    addEventListener("scroll", follow, { passive: true });
    addEventListener("resize", remeasure);
    addEventListener(TOKENS_CHANGED, remeasure);
    return () => {
      photo?.removeEventListener("load", remeasure);
      removeEventListener("scroll", follow);
      removeEventListener("resize", remeasure);
      removeEventListener(TOKENS_CHANGED, remeasure);
    };
  }, []);

  return (
    <section ref={section} className="hero">
      <div className="hero-bento">
        <Window className="hero-work">
          <NotebookRings ref={rings} from={cafe} at={[0.64, 0.71]} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={cafe}
            src="/hero/ernest-cafe.webp"
            alt="Ernest sketching in a notebook, with an espresso"
            width={1023}
            height={1100}
            fetchPriority="high"
            className="hero-cafe"
          />
          <div className="hero-words">
            <div className="hero-greeting">
              <h1 className="text-h1 text-text-primary">{hero.greeting}</h1>
              <p className="mt-10 max-w-[26em] text-balance text-body text-text-primary md:mt-20">{hero.line}</p>
            </div>
            <div className="hero-list">
              <h2 className="text-h2" style={{ color: "var(--wheelhouse-color)" }}>{hero.wheelhouse.heading}</h2>
              <ul className="mt-5 text-body text-text-primary md:mt-10">
                {hero.wheelhouse.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </Window>

        <Window className="hero-jam">
          <GuitarToBoat ref={jam} />
        </Window>
      </div>
    </section>
  );
}
