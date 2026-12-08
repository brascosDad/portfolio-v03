"use client";

import { useEffect, useRef } from "react";
import { hero } from "@/data/hero";
import { clamp, mix } from "@/lib/motion";
import { readToken, TOKENS_CHANGED } from "@/lib/tokens";
import { Rings, type RingsHandle } from "./rings";
import { Window } from "./window";

const HEADER = 72;
const IN = 0.36; // of the scroll: the second window has arrived
const LEAVE = 0.18; // the first Wheelhouse line leaves the guitar
const LAND = 0.94; // the last one lands

// Two mirrored windows. Design opens alone, centered on the screen. Scrolling
// brings music up under it, and the music carries Wheelhouse out of the guitar.
// Both sets of rings, and the words, travel at exactly the same speed: one set by
// the scroll, plus a slow drift that never stops.
// On phones and short windows nothing is pinned and Wheelhouse is already out.
export function Hero() {
  const section = useRef<HTMLElement>(null);
  const cafe = useRef<HTMLImageElement>(null);
  const guitar = useRef<HTMLImageElement>(null);
  const design = useRef<RingsHandle>(null);
  const music = useRef<RingsHandle>(null);

  useEffect(() => {
    const root = section.current;
    if (!root) return;
    const $ = (s: string) => root.querySelector<HTMLElement>(s)!;
    const bento = $(".hero-bento");
    const designBox = $(".hero-design");
    const musicBox = $(".hero-music");
    const lines = [...root.querySelectorAll<HTMLElement>(".hero-list h2, .hero-list li")];
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const pinned = matchMedia("(min-width: 768px) and (min-height: 720px)");
    const track = root.closest<HTMLElement>("[data-hero-track]");

    let g = { room: 0, gap: 0, second: 0, runway: 1, rate: 1, ring: 38, drift: 0, starts: [] as number[] };
    const measure = () => {
      const room = bento.clientHeight;
      const gap = parseFloat(getComputedStyle(bento).rowGap) || 0;
      const second = Math.max((room - gap) / 2, 320);
      if (pinned.matches) bento.style.setProperty("--second", `${second}px`);
      else bento.style.removeProperty("--second");
      lines.forEach((line) => (line.style.transform = line.style.opacity = ""));

      // How far each line travels: from the guitar, straight across to its place.
      const box = musicBox.getBoundingClientRect();
      const photo = guitar.current!;
      const sx = photo.offsetLeft + photo.offsetWidth * 0.62;
      const starts = lines.map((line) => Math.max(1, sx - (line.getBoundingClientRect().left - box.left)));
      const ring = Math.max(12, readToken("--wave-gap"));
      const runway = track?.querySelector<HTMLElement>(".hero-runway")?.offsetHeight ?? 0;
      const farthest = Math.max(...starts.map((far, i) => far + i * ring));
      const rate = runway ? farthest / (runway * (LAND - LEAVE)) : 1;
      g = { room, gap, second, runway, rate, ring, drift: readToken("--wave-drift"), starts };
      design.current?.measure();
      music.current?.measure();
    };

    const layout = () => {
      if (!pinned.matches || still.matches || !g.runway) {
        bento.style.removeProperty("--first");
        if (pinned.matches) bento.style.setProperty("--first", `${g.room - g.second - g.gap}px`);
        designBox.style.transform = musicBox.style.transform = "";
        design.current?.measure();
        return;
      }
      const scrolled = clamp(-(track?.getBoundingClientRect().top ?? 0) / g.runway) * g.runway;
      const k = clamp(scrolled / (g.runway * IN));
      bento.style.setProperty("--first", `${mix(g.room, g.room - g.second - g.gap, k)}px`);
      // Centered between the header and the bottom of the screen, then up to its place.
      const center = (innerHeight + HEADER) / 2 - (bento.offsetTop + g.room / 2);
      designBox.style.transform = `translateY(${(1 - k) * Math.max(0, center)}px)`;
      const offscreen = Math.max(40, innerHeight - root.offsetHeight + 40);
      musicBox.style.transform = `translateY(${(1 - k) * offscreen}px)`;
      lines.forEach((line, i) => {
        const far = g.starts[i];
        const out = (scrolled - g.runway * LEAVE) * g.rate - i * g.ring;
        line.style.transform = `translateX(${far * (1 - clamp(out / far))}px)`;
        line.style.opacity = String(clamp((out - 110) / 140));
      });
      design.current?.measure();
    };

    const drawRings = () => {
      const drifted = still.matches ? 0 : (performance.now() / 1000) * g.drift;
      const traveled = still.matches ? g.ring / 2 : scrollY * g.rate + drifted;
      design.current?.draw(traveled);
      music.current?.draw(traveled);
    };

    const follow = () => {
      if (pinned.matches && !still.matches) layout();
      drawRings();
    };
    const remeasure = () => {
      designBox.style.transform = musicBox.style.transform = "";
      measure();
      layout();
      drawRings();
    };

    let frame = 0;
    const drift = () => {
      drawRings();
      frame = requestAnimationFrame(drift);
    };
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && !still.matches) frame = requestAnimationFrame(drift);
    });

    remeasure();
    seen.observe(root);
    document.fonts?.ready.then(remeasure);
    const photos = [cafe.current, guitar.current];
    photos.forEach((photo) => photo?.addEventListener("load", remeasure));
    addEventListener("scroll", follow, { passive: true });
    addEventListener("resize", remeasure);
    addEventListener(TOKENS_CHANGED, remeasure);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      photos.forEach((photo) => photo?.removeEventListener("load", remeasure));
      removeEventListener("scroll", follow);
      removeEventListener("resize", remeasure);
      removeEventListener(TOKENS_CHANGED, remeasure);
    };
  }, []);

  return (
    <section ref={section} className="hero">
      <div className="hero-bento">
        <Window className="hero-design">
          <Rings ref={design} from={cafe} at={[0.64, 0.71]} />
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
          <div className="hero-greeting">
            <h1 className="text-h1 text-text-primary">{hero.greeting}</h1>
            <p className="mt-10 max-w-[26em] text-balance text-body text-text-primary md:mt-20">{hero.line}</p>
          </div>
        </Window>

        <Window className="hero-music">
          <Rings ref={music} from={guitar} at={[0.62, 0.41]} />
          <div className="hero-list">
            <h2 className="text-h2" style={{ color: "var(--wheelhouse-color)" }}>{hero.wheelhouse.heading}</h2>
            <ul className="mt-5 text-body text-text-primary md:mt-10">
              {hero.wheelhouse.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={guitar}
            src="/hero/ernest-guitar.webp"
            alt="Ernest singing and playing guitar"
            width={951}
            height={1960}
            className="hero-guitar"
          />
        </Window>
      </div>
    </section>
  );
}
