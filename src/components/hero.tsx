"use client";

import { useEffect, useRef } from "react";
import { hero } from "@/data/hero";
import { clamp, mix } from "@/lib/motion";
import { readToken, TOKENS_CHANGED } from "@/lib/tokens";
import { Desk, type DeskHandle } from "./desk";
import { Hood } from "./hood";
import { Rings, type RingsHandle } from "./rings";
import { Window } from "./window";
import { WordToys } from "./word-toys";
import { useChoice } from "@/lib/use-choice";

// What lies on the hero's gray, under everything else (--hero-bg)
function Backdrop() {
  const bg = useChoice("--hero-bg", "none");
  if (bg === "grid") return <span aria-hidden="true" className="hero-grid" />;
  if (bg === "marks") return <span aria-hidden="true" className="hero-marks"><i /><i /><i /><i /></span>;
  return null;
}

const HEADER = 72;
const SMALL = 340; // how short design gets on its own

// Two mirrored windows with the same rings: same person, different source. Design
// opens alone, centered on the screen at any size. Scrolling brings music up
// under it, one pixel per pixel, with Wheelhouse already inside. The moment it
// arrives the page scrolls on, so there's never anything to wait for.
// On phones and short windows nothing is pinned. The music window can be turned
// off (--hero-music). Then the page holds while design shrinks to just its words, so
// the work arrives at twice the speed of the scroll.
export function Hero() {
  const section = useRef<HTMLElement>(null);
  const cafe = useRef<HTMLDivElement>(null);
  const guitar = useRef<HTMLImageElement>(null);
  const design = useRef<RingsHandle>(null);
  const music = useRef<RingsHandle>(null);
  const desk = useRef<DeskHandle>(null);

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

    let solo = false;
    let g = { room: 0, gap: 0, first: 0, second: 0, top: 0, rest: 0, offscreen: 0, travel: 0, drift: 0 };
    const measure = () => {
      solo = getComputedStyle(musicBox).display === "none";
      root.style.height = "";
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
      const travel = solo ? Math.max(1, (first - SMALL) / 2) : first + offscreen - (room - second - gap);
      if (runway) runway.style.height = pinned.matches && !still.matches ? `${travel}px` : "0px";
      g = {
        room, gap, first, second, offscreen, travel, rest,
        top: (innerHeight - first) / 2 - rest,
        drift: readToken("--wave-drift"),
      };
      design.current?.measure();
      desk.current?.measure();
      music.current?.measure();
    };

    const layout = () => {
      if (!pinned.matches) {
        designBox.style.transform = musicBox.style.transform = "";
        return;
      }
      const scrolled = -(track?.getBoundingClientRect().top ?? 0);
      if (solo) {
        // Alone, the hero ends where its one window does.
        const k = still.matches ? 0 : clamp(scrolled / g.travel);
        const height = mix(g.first, Math.min(g.first, SMALL), k);
        const top = mix(g.top, HEADER + 24 - g.rest, k);
        bento.style.setProperty("--first", `${height}px`);
        designBox.style.transform = `translateY(${top}px)`;
        root.style.height = `${g.rest + top + height}px`;
        design.current?.measure();
        desk.current?.measure();
        return;
      }
      const k = still.matches ? 1 : clamp(scrolled / g.travel);
      bento.style.setProperty("--first", `${mix(g.first, g.room - g.second - g.gap, k)}px`);
      designBox.style.transform = `translateY(${(1 - k) * g.top}px)`;
      musicBox.style.transform = `translateY(${(1 - k) * g.offscreen}px)`;
      design.current?.measure();
      desk.current?.measure();
    };

    let buzzed = 0;
    let then = 0;
    const drawRings = () => {
      const drifted = still.matches ? 0 : (performance.now() / 1000) * g.drift;
      const now = performance.now() / 1000;
      buzzed += Math.min(0.05, now - then) * (desk.current?.buzz() ?? 0) * 260; // coffee
      then = now;
      const traveled = still.matches ? 0 : scrollY + drifted + buzzed;
      design.current?.draw(traveled);
      desk.current?.draw();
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
    const photos = [cafe.current?.querySelector("img"), guitar.current];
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
          <Backdrop />
          <Rings ref={design} from={cafe} at={[0.64, 0.71]} />
          <Desk ref={desk} figure={cafe} />
          <div className="hero-greeting">
            <h1 className="max-w-[12em] text-balance text-h1 text-text-primary"><WordToys text={hero.greeting} /></h1>
            <p className="mt-10 max-w-[24em] text-balance text-body text-text-primary md:mt-20">{hero.line}</p>
            <p className="mt-10 max-w-[30em] text-balance text-small text-text-muted md:mt-20">{hero.proof}</p>
            <div className="hero-loves mt-20 md:mt-30">
              <h2 className="text-body font-bold text-text-primary">{hero.loves}</h2>
              <ul className="mt-5 text-body text-text-primary">
                {hero.wheelhouse.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </Window>

        <Window className="hero-music">
          <Backdrop />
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
      <Hood />
    </section>
  );
}
