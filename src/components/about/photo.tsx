import Image from "next/image";

interface AboutPhotoProps {
  src: string;
  alt: string;
}

// A layer of a cover. Every layer is the same crop, so they always line up.
export function AboutPhoto({ src, alt }: AboutPhotoProps) {
  return <Image src={src} alt={alt} fill priority sizes="(min-width: 1024px) 50vw, 100vw" />;
}
