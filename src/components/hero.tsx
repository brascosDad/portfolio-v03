"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { hero } from "@/data/hero";
import { readToken, TOKENS_CHANGED } from "@/lib/tokens";
import { WaveField } from "./wave-field";
import { Window } from "./window";

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => {
  const c = clamp(x);
  return c * c * (3 - 2 * c);
};
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

// Three windows in white paper. They hold still while the gray layer scrolls:
//   0–100%  Ernest moves up, locked to the scroll
//   0–50%   the small window grows around Wheelhouse
//   50–90%  Doghouse comes in and everything shoves the sunglasses photo out
export function Hero() {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = section.current;
    if (!root) return;
    const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
    const bento = $(".hero-bento");
    const text = $(".hero-text");
    const list = $(".hero-list");
    const dog = $(".hero-dog");
    const pic = $<HTMLImageElement>(".hero-pic");
    const fig = $<HTMLImageElement>(".hero-fig");
    const w3 = $(".hero-w3");
    const rows = [...list.querySelectorAll("li")];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const GOLDEN = 0.382;

    let g = { wide: false, h: 0, hb0: 0, hb1: 0, gap: 0, margin: 0, y0: 0, push: 0, pan: 1 };

    const measure = () => {
      const wide = innerWidth >= 768;
      const css = getComputedStyle(bento);
      const px = (name: string) => parseFloat(css.getPropertyValue(name));
      const h = bento.clientHeight - px("--top") - px("--bot");
      const gap = px("--gap");
      const margin = wide && h > 600 ? 36 : 20;
      const listTop = parseFloat(getComputedStyle(list).top);
      const hb0 = h * readToken("--hero-small");
      const tallest = h - gap - text.offsetHeight - margin * 2;
      const hb1 = Math.max(hb0, Math.min(tallest, Math.max(h * GOLDEN, list.offsetHeight + listTop * 2)));
      const drift = readToken("--hero-drift");
      const space = h - gap - hb0 - text.offsetHeight - margin;
      list.style.marginLeft = "0px";
      g = {
        wide, h, hb0, hb1, gap, margin,
        y0: Math.min(margin + drift, Math.max(margin, space)),
        push: list.offsetLeft - px("--inset"),
        pan: readToken("--hero-pan"),
      };
    };

    const draw = (p: number) => {
      const grow = clamp(p / 0.5);
      const hb = mix(g.hb0, g.hb1, grow);
      bento.style.setProperty("--hb", `${hb}px`);
      text.style.transform = `translateY(${mix(g.y0, g.margin, grow)}px)`;
      rows.forEach((row, i) => {
        const u = ease((grow * 1.3 - i * 0.1) / 0.35);
        row.style.transform = `translateY(${(1 - u) * (14 + i * 7)}px)`;
        row.style.opacity = String(0.15 + 0.85 * u);
      });
      // Ends at the feet, but always travels far enough to notice.
      const box = w3.clientHeight;
      const feet = box - fig.offsetHeight - 16;
      const top = Math.max(box * 0.05, Math.min(box * 0.2, feet + box * 0.35));
      const y = mix(top, Math.min(feet, top - box * 0.35), clamp(p * g.pan));
      fig.style.transform = `translate(${g.wide ? -50 : -42}%, ${y}px)`;
      const push = ease((p - 0.5) / 0.4);
      list.style.marginLeft = `${-push * g.push}px`;
      pic.style.transform = `translateX(${-push * (g.push * 1.15 + 12)}px)`;
      dog.style.opacity = String(clamp(push * 4));
      dog.style.transform = `translateX(${(1 - push) * bento.clientWidth * 0.18}px)`;
    };

    if (still) {
      const settle = () => {
        measure();
        draw(1);
        fig.style.transform = `translate(${g.wide ? -50 : -42}%, ${g.h * 0.05}px)`;
      };
      settle();
      addEventListener("resize", settle);
      return () => removeEventListener("resize", settle);
    }

    let p = 0;
    const target = () => {
      const track = root.closest<HTMLElement>("[data-hero-track]");
      const runway = track?.querySelector<HTMLElement>(".hero-runway")?.offsetHeight ?? 0;
      return track ? clamp(-track.getBoundingClientRect().top / Math.max(1, runway)) : 0;
    };
    // No easing between the scroll and the page: they move as one.
    const follow = () => {
      const to = target();
      if (to !== p) draw((p = to));
    };
    const remeasure = () => {
      measure();
      p = target();
      draw(p);
    };

    measure();
    p = target();
    draw(p);
    document.fonts?.ready.then(remeasure);
    if (!fig.complete) fig.addEventListener("load", remeasure, { once: true });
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
      <WaveField className="hero-view bg-bg-primary">
        <div className="hero-bento">
          <div className="hero-w hero-w1">
            <Window waves>
              <div className="hero-text">
                <div className="hero-rise">
                  <h1 className="text-h1 text-text-primary">{hero.greeting}</h1>
                  <p className="mt-10 md:mt-20 max-w-[26em] text-body text-text-primary md:text-h2 md:leading-[1.35] md:font-normal">{hero.line}</p>
                  <p className="mt-10 md:mt-20 text-small text-text-muted">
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
              </div>
            </Window>
          </div>

          <div className="hero-w hero-w2">
            <Window waves>
              <div className="hero-rise absolute inset-0 pointer-events-none">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/hero/ernest-sunglasses.webp" alt="" width={620} height={651} className="hero-pic" />
              </div>
              <div className="hero-list">
                <h2 className="text-h2" style={{ color: "var(--wheelhouse-color)" }}>{hero.wheelhouse.heading}</h2>
                <ul className="mt-5 md:mt-10 text-body text-text-primary">
                  {hero.wheelhouse.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="hero-dog text-text-muted">
                <h2 className="text-h2">{hero.doghouse.heading}</h2>
                <ul className="mt-5 md:mt-10 text-body">
                  {hero.doghouse.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </Window>
          </div>

          <div className="hero-w hero-w3">
            <Window waves="source">
              <div className="hero-climb absolute inset-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/hero/ernest-guitar.webp"
                  alt="Ernest singing and playing guitar"
                  width={951}
                  height={1960}
                  fetchPriority="high"
                  data-wave-origin="0.39,0.160"
                  className="hero-fig"
                />
              </div>
            </Window>
          </div>
        </div>
      </WaveField>
    </section>
  );
}
