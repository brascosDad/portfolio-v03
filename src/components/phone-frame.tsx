"use client";

import { useEffect, useRef, useState } from "react";
import { DeviceFrame } from "./device-frame";

// The Home Depot prototypes are drawn at 390 by 780. These put them in a real phone and
// shrink it to fit whatever it's in, on the home page card and on the case page alike.
const PHONE_W = 428 + 12; // the phone, plus its rim
const PHONE_H = 780 + 38 + 12;

export function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <DeviceFrame kind="phone" island width={428}>
      <div className="relative bg-bg-primary" style={{ width: 390, height: 780 }}>{children}</div>
    </DeviceFrame>
  );
}

export function ResponsivePhone({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const available = el.clientWidth;
      setScale(Math.min(1, available / PHONE_W));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full flex justify-center">
      <div
        style={{
          width: Math.round(PHONE_W * scale),
          height: Math.round(PHONE_H * scale),
        }}
      >
        <div
          className="origin-top-left"
          style={{
            width: PHONE_W,
            height: PHONE_H,
            transform: scale < 1 ? `scale(${scale})` : undefined,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
