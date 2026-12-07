import type { Walkthrough } from "@/lib/types";

// Home page "Walkthroughs" section. The section stays hidden in production
// until every entry has a loomId (see walkthroughs-section.tsx), so it's
// safe to merge before the videos are recorded.
export const walkthroughs: Walkthrough[] = [
  {
    id: "fall-fest",
    title: "Fall Fest map",
    subtitle: "A design system an AI agent builds against",
    duration: "6 min",
    loomId: "28e3253049d94652957f23616053415e",
    details:
      "Design co-chair · About two weeks · Digital map (QR) + print companion · About 1,100 people used it, over 90% on phones",
    link: { label: "View the live map", href: "https://fall-fest-map.vercel.app/" },
  },
  {
    id: "niagara",
    title: "Niagara",
    subtitle: "Simplifying a twenty-year-old expert tool",
    duration: "11 min",
    loomId: "3a8bd892a20f43f2af727054bd33d175",
  },
];
