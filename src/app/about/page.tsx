import type { Metadata } from "next";
import { Covers } from "@/components/about/covers";

export const metadata: Metadata = {
  title: "About — Ernest Son",
  description:
    "Ernest Son — Lead Product Designer in Atlanta, GA. From mechanical engineering to product design.",
};

export default function AboutPage() {
  return (
    <div className="page pt-60 pb-20 md:pt-100">
      <Covers />
    </div>
  );
}
