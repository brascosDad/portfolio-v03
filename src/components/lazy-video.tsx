"use client";

import { useEffect, useRef } from "react";

interface LazyVideoProps extends Omit<React.VideoHTMLAttributes<HTMLVideoElement>, "src"> {
  src: string;
  loop?: boolean;
  ref?: React.RefObject<HTMLVideoElement | null>;
}

// A muted looping clip that downloads only as it nears the screen, and pauses when it
// leaves. The home page has several; loading them all up front held the page back.
export function LazyVideo({ src, loop = true, ref, ...rest }: LazyVideoProps) {
  const own = useRef<HTMLVideoElement>(null);
  const video = ref ?? own;
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    let seen = false;
    let ready = false;
    const start = () => {
      if (!ready || !seen) return;
      if (!el.src) el.src = src;
      void el.play().catch(() => {});
    };
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) start();
      else el.pause();
    }, { rootMargin: "200px 0px" });
    watch.observe(el);
    // Nothing downloads until the page itself has finished loading and settled
    const settle = () => setTimeout(() => { ready = true; start(); }, 1500);
    if (document.readyState === "complete") settle();
    else addEventListener("load", settle, { once: true });
    return () => {
      watch.disconnect();
      removeEventListener("load", settle);
    };
  }, [src, video]);
  return <video ref={video} muted playsInline loop={loop} preload="none" {...rest} />;
}
