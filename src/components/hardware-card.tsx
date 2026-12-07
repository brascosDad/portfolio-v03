"use client";

import { useRef } from "react";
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
          src={item.image}
          alt={item.name}
          className="absolute inset-0 w-full h-full object-contain"
          style={{ transform: `scale(${item.scale ?? 1}) translateY(${item.translateY ?? -40}px)` }}
        />
      )}

      {/* Light overlay */}
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: inView
            ? "rgba(255, 255, 255, 0.52)"
            : "rgba(255, 255, 255, 0)",
          transition: "background-color 0.5s ease",
        }}
      />

      {/* Text block */}
      <div
        className="absolute inset-0 flex flex-col justify-end p-[20px]"
        style={{
          opacity: inView ? 1 : 0,
          transform: inView ? "translateY(0)" : "translateY(10px)",
          transition: "opacity 0.42s ease 0.16s, transform 0.42s ease 0.16s",
        }}
      >
        <p className="ml-[10px] text-body font-bold text-text-primary">
          {item.name}
        </p>
        <p className="ml-[10px] mt-0 text-body text-text-secondary">
          {item.company}
        </p>
        <div className="mt-[10px] flex flex-wrap gap-[5px]">
          {item.roles.map((role) => (
            <span
              key={role}
              className="text-eyebrow uppercase px-[10px] py-[5px] text-text-muted border border-border"
              style={{ borderRadius: "20px" }}
            >
              {role}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
