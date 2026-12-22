import Image from "next/image";
import { clsx } from "clsx";

const PHOTOS = {
  rowing: { src: "/about/rowing.webp", alt: "Ernest rowing a boat on a mountain lake" },
  "rowing-front": { src: "/about/rowing-front.webp", alt: "" },
  stage: { src: "/about/stage.webp", alt: "Ernest singing and playing electric guitar with his band" },
};

export function AboutPhoto({ name, className }: { name: keyof typeof PHOTOS; className?: string }) {
  return <Image {...PHOTOS[name]} alt={PHOTOS[name].alt} fill priority sizes="(min-width: 768px) 60vw, 100vw" className={clsx("object-cover", className)} />;
}
