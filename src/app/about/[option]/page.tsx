import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { clsx } from "clsx";
import { Cutouts } from "@/components/about/cutouts";
import { Letter } from "@/components/about/letter";
import { Materials } from "@/components/about/materials";

// Three About pages to choose from. Nothing links here. Once one is picked it becomes
// /about, and this route and the other two go. Never built for the live site.
const OPTIONS = { "1": ["Letter", Letter], "2": ["Materials", Materials], "3": ["Cutouts", Cutouts] } as const;

export const metadata: Metadata = { title: "About options — Ernest Son", robots: { index: false } };
export const dynamicParams = false;
export const generateStaticParams = () =>
  process.env.NEXT_PUBLIC_VERCEL_ENV === "production" ? [] : Object.keys(OPTIONS).map((option) => ({ option }));

export default async function AboutOption({ params }: { params: Promise<{ option: string }> }) {
  const { option } = await params;
  if (!(option in OPTIONS)) notFound();
  const Option = OPTIONS[option as keyof typeof OPTIONS][1];
  return (
    <div className="page pt-80 pb-160 md:pt-120">
      <Option />
      <div className="raised fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 gap-5 p-5 text-small">
        {Object.entries(OPTIONS).map(([id, [name]]) => (
          <Link key={id} href={`/about/${id}`} className={clsx("whitespace-nowrap rounded-sm px-15 py-10", id === option ? "bg-text-primary text-bg-primary" : "text-text-primary")}>
            {id}. {name}
          </Link>
        ))}
      </div>
    </div>
  );
}
