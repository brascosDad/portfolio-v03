"use client";

import { useEffect, useRef } from "react";
import { BriefcaseBusiness, MapPin } from "lucide-react";
import { hero } from "@/data/hero";
import { clamp, mix } from "@/lib/motion";
import { TOKENS_CHANGED } from "@/lib/tokens";
import { Desk, type DeskHandle } from "./desk";
import { Hood } from "./hood";
import { Window } from "./window";
import { WordToys } from "./word-toys";
const HEADER = 72;
const STATUS = [[MapPin, hero.status.place], [BriefcaseBusiness, hero.status.roles]] as const;
const SMALL = 340; // the least design shrinks to on its own; never shorter than its words
const ROOM = 56; // space kept above and below the words once it has shrunk

// Two mirrored windows: same person, different source. Design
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
    let g = { room: 0, gap: 0, first: 0, second: 0, top: 0, rest: 0, offscreen: 0, travel: 0, small: SMALL };
    const measure = () => {
      solo = getComputedStyle(musicBox).display === "none";
      root.style.height = "";
      const room = bento.clientHeight;
      const gap = parseFloat(getComputedStyle(bento).rowGap) || 0;
      const second = Math.max((room - gap) / 2, 320);
      // Centered on the whole screen. The header is see-through, so it reads as
      // empty space; the same amount goes below.
      const margin = HEADER + Math.max(24, innerHeight * 0.03);
      if (pinned.matches) bento.style.setProperty("--second", `${second}px`);
      else ["--first", "--second"].forEach((name) => bento.style.removeProperty(name));
      const rest = bento.offsetTop;
      // Its least height still holds every word, measured, since the copy can change
      const words = [...$(".hero-greeting").children].filter((c) => getComputedStyle(c).display !== "none");
      const said = words.length ? words.at(-1)!.getBoundingClientRect().bottom - words[0].getBoundingClientRect().top : 0;
      const small = Math.max(SMALL, Math.ceil(said + ROOM * 2));
      designBox.style.setProperty("--hero-least", `${small}px`);
      // and the photo's as big as it can be without the coffee reaching the words
      const photo = $(".hero-cafe");
      const right = $(".hero-greeting").offsetLeft - 12;
      photo.style.removeProperty("max-height");
      if (matchMedia("(min-width: 768px)").matches && photo.offsetHeight) {
        const reach = 0.6 * (photo.offsetWidth / photo.offsetHeight); // how much of it is right of its anchor
        photo.style.maxHeight = `${Math.round((right - photo.offsetLeft) / reach)}px`;
      }
      const first = Math.max(small, Math.min(innerHeight - margin * 2, bento.clientWidth * 0.7, 920));
      // Music starts just below the bottom of the screen, however tall that is.
      const offscreen = Math.max(40, innerHeight - (rest + first + gap) + 20);
      // A third of the scroll it saves, so the work comes up quickly
      const travel = solo ? Math.max(1, (first - small) / 3) : first + offscreen - (room - second - gap);
      if (runway) runway.style.height = pinned.matches && !still.matches ? `${travel}px` : "0px";
      g = {
        room, gap, first, second, offscreen, travel, rest, small,
        top: Math.max(HEADER + 24, (innerHeight - first) / 2) - rest, // never up under the header
      };
      // The hood's handle hangs as far under the window as the header is above it, so on a
      // tall screen the next section starts lower, to stay clear of it
      if (pinned.matches) root.style.setProperty("--hero-room", `${Math.round(g.top + rest - HEADER + 110)}px`);
      else root.style.removeProperty("--hero-room");
      desk.current?.measure();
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
        const height = mix(g.first, Math.min(g.first, g.small), k);
        const top = mix(g.top, HEADER + 24 - g.rest, k);
        bento.style.setProperty("--first", `${height}px`);
        designBox.style.transform = `translateY(${top}px)`;
        root.style.height = `${g.rest + top + height}px`;
          desk.current?.measure();
        return;
      }
      const k = still.matches ? 1 : clamp(scrolled / g.travel);
      bento.style.setProperty("--first", `${mix(g.first, g.room - g.second - g.gap, k)}px`);
      designBox.style.transform = `translateY(${(1 - k) * g.top}px)`;
      musicBox.style.transform = `translateY(${(1 - k) * g.offscreen}px)`;
      desk.current?.measure();
    };

    const drawDesk = () => desk.current?.draw();

    const follow = () => {
      if (pinned.matches && !still.matches) layout();
      drawDesk();
    };
    const remeasure = () => {
      designBox.style.transform = musicBox.style.transform = "";
      measure();
      layout();
      drawDesk();
    };

    let frame = 0;
    const drift = () => {
      drawDesk();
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
          <Desk ref={desk} figure={cafe} />
          <div className="hero-greeting">
            <h1 className="max-w-[12em] text-balance text-h1 text-text-primary"><WordToys text={hero.greeting} /></h1>
            {hero.lines.map((line) => (
              <p key={line} className="mt-10 max-w-[24em] text-balance text-body text-text-primary md:mt-20">{line}</p>
            ))}
            <ul className="mt-15 space-y-5 text-small text-text-muted md:mt-20">
              {STATUS.map(([Icon, line]) => (
                // The icon is as tall as one line of text, so it stays level with the first if the words wrap
                <li key={line} className="flex gap-10">
                  <Icon aria-hidden strokeWidth={1.75} className="h-[1lh] w-[1.15em] shrink-0" />
                  <span className="text-balance">{line}</span>
                </li>
              ))}
            </ul>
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
