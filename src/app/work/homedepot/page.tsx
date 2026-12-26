import type { Metadata } from "next";
import { getCaseStudy } from "@/data/case-studies";
import { share } from "@/lib/share";
import { CaseStudyPage } from "@/components/case-study-page";

const study = getCaseStudy("work/homedepot")!;

export const metadata: Metadata = {
  title: `${study.meta.company} — Ernest Son`,
  description: study.subtitle,
  openGraph: share(`${study.meta.company} — Ernest Son`, "/work/homedepot"),
};

export default function HomeDepotPage() {
  return <CaseStudyPage study={study} />;
}
