"use client";

import { useEffect, useRef } from "react";
import { hero } from "@/data/hero";
import { clamp, mix } from "@/lib/motion";
import { readToken, TOKENS_CHANGED } from "@/lib/tokens";
import { Rings, type RingsHandle } from "./rings";
import { Window } from "./window";

const HEADER = 72;

// Two mirrored windows with the same rings: same person, different source. Design
// opens alone, centered on the screen at any size. Scrolling brings music up
// under it, one pixel per pixel, with Wheelhouse already inside. The moment it
// arrives the page scrolls on, so there's never anything to wait for.
// On phones and short windows nothing is pinned.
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
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const pinned = matchMedia("(min-width: 768px) and (min-height: 720px)");
    const track = root.closest<HTMLElement>("[data-hero-track]");
    const runway = track?.querySelector<HTMLElement>(".hero-runway");

    let g = { room: 0, gap: 0, first: 0, second: 0, top: 0, offscreen: 0, travel: 0, ring: 38, drift: 0 };
    const measure = () => {
      const room = bento.clientHeight;
      const gap = parseFloat(getComputedStyle(bento).rowGap) || 0;
      const second = Math.max((room - gap) / 2, 320);
      // Centered on the whole screen. The header is see-through, so it reads as
      // empty space; the same amount goes below.
      const margin = HEADER + Math.max(24, innerHeight * 0.03);
      const first = Math.min(innerHeight - margin * 2, bento.clientWidth * 0.7, 920);
      if (pinned.matches) bento.style.setProperty("--second", `${second}px`);
      else ["--first", "--second"].forEach((name) => bento.style.removeProperty(name));
      const rest = bento.offsetTop;
      // Music starts just below the bottom of the screen, however tall that is.
      const offscreen = Math.max(40, innerHeight - (rest + first + gap) + 20);
      const travel = first + offscreen - (room - second - gap);
      if (runway) runway.style.height = pinned.matches && !still.matches ? `${travel}px` : "0px";
      g = {
        room, gap, first, second, offscreen, travel,
        top: (innerHeight - first) / 2 - rest,
        ring: Math.max(12, readToken("--wave-gap")),
        drift: readToken("--wave-drift"),
      };
      design.current?.measure();
      music.current?.measure();
    };

    const layout = () => {
      if (!pinned.matches) {
        designBox.style.transform = musicBox.style.transform = "";
        return;
      }
      const scrolled = -(track?.getBoundingClientRect().top ?? 0);
      const k = still.matches ? 1 : clamp(scrolled / g.travel);
      bento.style.setProperty("--first", `${mix(g.first, g.room - g.second - g.gap, k)}px`);
      designBox.style.transform = `translateY(${(1 - k) * g.top}px)`;
      musicBox.style.transform = `translateY(${(1 - k) * g.offscreen}px)`;
      design.current?.measure();
    };

    const drawRings = () => {
      const drifted = still.matches ? 0 : (performance.now() / 1000) * g.drift;
      const traveled = still.matches ? g.ring / 2 : scrollY + drifted;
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
