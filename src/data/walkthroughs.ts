import type { Walkthrough } from "@/lib/types";

// Home page "Walkthroughs" section. The section stays hidden in production
// until every entry has a loomId (see walkthroughs-section.tsx), so it's
// safe to merge before the videos are recorded.
export const walkthroughs: Walkthrough[] = [
  {
    id: "fall-fest",
    title: "Building a design system AI can follow",
    subtitle: "Tested on a neighborhood festival map",
    duration: "5 min",
    loomId: "28e3253049d94652957f23616053415e",
  },
  {
    id: "niagara",
    title: "Creating a simple mode for complex tools",
    subtitle: "Updating building management software after 20 years",
    duration: "9 min",
    poster: "/walkthroughs/niagara.webp",
    loomId: "3a8bd892a20f43f2af727054bd33d175",
  },
];
