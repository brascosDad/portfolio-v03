"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { hero } from "@/data/hero";
import { clamp, mix, type Scrubbed } from "@/lib/motion";
import { readToken, TOKENS_CHANGED } from "@/lib/tokens";
import { GuitarToBoat } from "./guitar-to-boat";
import { NotebookRings } from "./notebook-rings";
import { Window } from "./window";

// Work on top, play underneath. On wide screens the page holds still while the
// bottom row grows and Wheelhouse scrolls up into it. Its last item lands as the
// boat does. On phones everything is already open, and the
// guitar box plays as it scrolls through view.
export function Hero() {
  const section = useRef<HTMLElement>(null);
  const cafe = useRef<HTMLImageElement>(null);
  const rings = useRef<Scrubbed>(null);
  const jam = useRef<Scrubbed>(null);

  useEffect(() => {
    const root = section.current;
    if (!root) return;
    const bento = root.querySelector<HTMLElement>(".hero-bento")!;
    const list = root.querySelector<HTMLElement>(".hero-list")!;
    const jamBox = root.querySelector<HTMLElement>(".hero-jam")!;
    const heading = list.querySelector<HTMLElement>("h2")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const wide = matchMedia("(min-width: 768px)");

    const progress = () => {
      if (still.matches) return 1;
      if (!wide.matches) {
        const top = jamBox.getBoundingClientRect().top;
        return clamp((innerHeight * 0.8 - top) / (innerHeight * 0.6));
      }
      const track = root.closest<HTMLElement>("[data-hero-track]");
      const runway = track?.querySelector<HTMLElement>(".hero-runway")?.offsetHeight ?? 0;
      return track ? clamp(-track.getBoundingClientRect().top / Math.max(1, runway)) : 0;
    };

    let start = 0;
    let end = 0;
    let hidden = 0;
    const measure = () => {
      const room = bento.clientHeight;
      start = room * readToken("--hero-row");
      end = Math.max(start, Math.min(room * 0.6, Math.max(room * 0.45, list.offsetHeight)));
      // Just the heading shows at first, sitting on the bottom edge.
      hidden = 20 + list.querySelector("ul")!.getBoundingClientRect().bottom - heading.getBoundingClientRect().bottom;
    };

    let last = -1;
    const draw = (p: number) => {
      last = p;
      const grow = wide.matches ? clamp(p / 0.92) : 1;
      bento.style.setProperty("--row", `${mix(start, end, grow)}px`);
      list.style.transform = `translateY(${(1 - grow) * hidden}px)`;
      rings.current?.draw(p);
      jam.current?.draw(p);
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

    remeasure();
    document.fonts?.ready.then(remeasure);
    cafe.current?.addEventListener("load", remeasure);
    addEventListener("scroll", follow, { passive: true });
    addEventListener("resize", remeasure);
    addEventListener(TOKENS_CHANGED, remeasure);
    return () => {
      removeEventListener("scroll", follow);
      removeEventListener("resize", remeasure);
      removeEventListener(TOKENS_CHANGED, remeasure);
    };
  }, []);

  return (
    <section ref={section} className="hero">
      <div className="hero-bento">
        <Window className="hero-desk">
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
          <div className="hero-text">
            <h1 className="text-h1 text-text-primary">{hero.greeting}</h1>
            <p className="mt-10 max-w-[26em] text-body text-text-primary md:mt-20">{hero.line}</p>
            <p className="mt-10 text-small text-text-muted md:mt-20">
              Built from scratch:{" "}
              {hero.built.map((item, i) => {
                const external = item.href.startsWith("http");
                return (
                  <span key={item.href}>
                    <Link
                      href={item.href}
                      target={external ? "_blank" : undefined}
                      rel={external ? "noopener noreferrer" : undefined}
                      className="underline decoration-accent underline-offset-4 hover:text-text-primary"
                    >
                      {item.label}
                    </Link>
                    {i < hero.built.length - 1 ? ", " : ""}
                  </span>
                );
              })}
            </p>
          </div>
        </Window>

        <Window className="hero-wheelhouse">
          <div className="hero-list">
            <h2 className="text-h2" style={{ color: "var(--wheelhouse-color)" }}>{hero.wheelhouse.heading}</h2>
            <ul className="mt-5 text-body text-text-primary md:mt-10">
              {hero.wheelhouse.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </Window>

        <Window className="hero-jam">
          <GuitarToBoat ref={jam} />
        </Window>
      </div>
    </section>
  );
}
