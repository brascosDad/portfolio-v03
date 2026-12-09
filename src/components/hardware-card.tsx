"use client";

import { useRef } from "react";
import { clsx } from "clsx";
import { useInView } from "motion/react";
import type { HardwareEntry } from "@/lib/types";

interface HardwareCardProps {
  item: HardwareEntry;
}

export function HardwareCard({ item }: HardwareCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "0px 0px -75% 0px", once: false });

  return (
    <div
      ref={ref}
      className="cutout aspect-[3/4]"
    >
      {/* Product image */}
      <div className="absolute inset-0 bg-bg-secondary" />
      {item.image && (
        <img
          loading="lazy"
          decoding="async"
          src={item.image}
          alt={item.name}
          className="absolute inset-0 w-full h-full object-contain"
          style={{ transform: `scale(${item.scale ?? 1}) translateY(${item.translateY ?? -40}px)` }}
        />
      )}

      {/* Light overlay */}
      <div
        className={clsx("absolute inset-0 bg-bg-primary/50 transition-opacity duration-500", !inView && "opacity-0")}
      />

      {/* Text block */}
      <div
        className="absolute inset-0 flex flex-col justify-end p-20"
        style={{
          opacity: inView ? 1 : 0,
          transform: inView ? "translateY(0)" : "translateY(10px)",
          transition: "opacity 0.42s ease 0.16s, transform 0.42s ease 0.16s",
        }}
      >
        <p className="ml-10 text-body font-bold text-text-primary">
          {item.name}
        </p>
        <p className="ml-10 mt-0 text-body text-text-secondary">
          {item.company}
        </p>
        <div className="mt-10 flex flex-wrap gap-5">
          {item.roles.map((role) => (
            <span
              key={role}
              className="text-eyebrow uppercase px-10 py-5 text-text-muted border border-border rounded-full"
            >
              {role}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
