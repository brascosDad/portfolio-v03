import type { CaseStudy } from "@/lib/types";

export const caseStudies: CaseStudy[] = [
  {
    slug: "work/homedepot",
    picture: {
      src: "/images/openers/homedepot-title.webp", width: 1344, height: 756,
      phone: { at: "78% 88%", zoom: 125, bright: 85, color: 115, circles: [[33.7, 95.2, 21.5, 100, 85], [56.2, 72.7, 17.6, 100, 90], [21.1, 37, 27.9, 87.8, 85], [68.4, 89.4, 15.9, 30.3, 90], [8, 100, 24.4, 45.1, 83], [39.7, 91.2, 23.7, 29.9, 90], [24.6, 68, 96.9, 100, 95]] },
      desktop: { at: "50% 74%", zoom: 100, bright: 80, color: 105, circles: [[10, 50, 28.2, 74.6, 80], [29.1, 58.6, 7.8, 21.8, 85], [57, 33, 38.2, 92.6, 90], [17, 86, 11.8, 21.8, 85], [43.2, 60.9, 12, 22.8, 90], [4, 104, 11.8, 22.8, 85], [21.6, 80.8, 11.8, 21.8, 95]] },
    },
    outcomes: [
      { trend: "down", from: 0, to: 65, unit: "percent", label: "less time on task" },
      { trend: "up", from: 1, to: 4, outOf: 5, label: "customer confidence", note: "Up from 1" },
    ],
    title: "The Home Depot \u2014 Rethinking Job Search for Skilled Tradespeople",
    subtitle: "Identifying and validating opportunity areas for the Path to Pro Network candidate experience.",
    meta: {
      company: "The Home Depot",
      role: "Staff UX Designer (Contract)",
      projectType: "B2B2C \u00b7 Mobile, Web",
      year: "2025\u20132026",
    },
    brief: "Path to Pro helps skilled tradespeople find jobs. The candidate side hadn’t changed in two years. As the only designer, I had to find where to start.",
    problem: "Candidate experience was inherited and untested \u2014 no one knew what was working or where job seekers were dropping off",
    outcome: "Three opportunity areas \u2014 each with tested, evidence-backed direction \u2014 moved into the FY26 product roadmap. Work that would typically take months was completed in under three weeks, using an AI-assisted workflow that compressed the cycle without cutting corners on rigor.",
    problemPoints: [
      "Onboarding drop-off was significantly above the acceptable threshold.",
      "Job application confidence was well below expectations.",
    ],
    outcomePoints: [
      "Onboarding time on task reduced by 65%",
      "Application confidence improved from 1 to 4 (out of 5)",
    ],
    resultPoints: [
      "65% less time on onboarding",
      "Application confidence: 1 to 4 out of 5",
      "All three ideas on the FY26 roadmap",
    ],
    aiTools: ["NotebookLM", "Gemini", "Figma Make"],
    bentoLayout: "phones",
    bentoMedia: [
      { type: "component", componentId: "profile-builder", alt: "Choosing your trades", color: "homedepot" },
      { type: "component", componentId: "ai-profile", alt: "AI writes your profile" },
      { type: "component", componentId: "apply-flow", alt: "Finding a job" },
    ],
    sections: [
      {
        heading: "Reading the Landscape",
        body: "I compared us with three competitors, and used NotebookLM to question our existing research.",
        customComponent: "competitive-grid",
      },
      {
        heading: "Where the Work Was",
        body: "We knew candidates were struggling, but not <em>where</em>. In a design sprint, three areas rose to the top.",
        customComponent: "sprint-structure",
      },
      {
        heading: "Finding a Strong Signal",
        body: "I tested those three areas with real tradespeople, using prototypes I built in Figma Make. It took two and a half weeks instead of a month or more.",
        bodyExtra: "Our bar was high: 80% of people had to get excited without being asked.\n\nEvery single person got excited about the AI profile builder. It shaped the FY26 roadmap.",
        inlineComponent: { id: "onboarding-wireframes", afterParagraph: 1 },
        customComponent: "prototypes",
      },
      {
        heading: "What Didn\u2019t Ship",
        body: "One thing we tested never made it into the product.",
        customComponent: "years-hood",
      },
    ],
    ctaText: "Want to see the findings? I’ll walk you through them.",
    ctaButtonLabel: "Let\u2019s talk",
    ctaButtonHref: "mailto:ernestleeson@gmail.com",
    nextSlug: "work/yonas-media",
    nextTitle: "Yonas Media",
  },
  {
    slug: "work/yonas-media",
    picture: {
      src: "/images/openers/yonas-title.webp", width: 2358, height: 618,
      phone: { at: "88% 40%", zoom: 100, bright: 74, color: 95, circles: [[14, 40, 50, 72, 86], [55, 50, 46, 66, 90], [80, 34, 32, 40, 93], [20, 84, 56, 70, 85], [64, 92, 44, 60, 90], [4, 104, 50, 50, 88], [40, 18, 34, 46, 95]] },
      desktop: { at: "50% 40%", zoom: 100, bright: 78, color: 95, circles: [[8, 44, 24, 78, 85], [27, 56, 22, 70, 88], [45, 36, 20, 74, 91], [63, 34, 26, 66, 93], [14, 94, 26, 66, 85], [38, 88, 20, 58, 90], [2, 110, 24, 50, 88]] },
    },
    outcomes: [
      { trend: "down", from: 780, to: 70, unit: "clock", label: "to book", note: "Down from 13 minutes" },
      { trend: "down", from: 75, to: 5, unit: "clock", label: "to enter a contract", note: "Down from 1:15" },
      { trend: "up", from: 0, to: 90, unit: "percent", label: "team adoption", note: "Used every day" },
    ],
    title: "Yonas Media \u2014 Collapsing a 13-Minute Workflow for a Music Booking Team",
    subtitle: "A custom booking system replacing 15 spreadsheets and two disconnected venue databases for a music management company\u2019s full team.",
    meta: {
      company: "Yonas Media",
      role: "Solo Designer, Developer & Project Lead",
      projectType: "Enterprise",
      year: "2026",
    },
    brief: "Yonas Media booked about 15 touring artists from 15 spreadsheets. I put every artist, date and venue in one place.",
    problem: "15 spreadsheets, a disconnected CRM, and email handoffs \u2014 no single person could see the full booking picture",
    outcome: "Booking inquiry time: 13 min \u2192 1 min 10 sec. Contract entry time: 1 min 15 sec \u2192 ~5 sec. Live and in active daily use.",
    problemPoints: [
      "15 individual spreadsheets, one per artist \u2014 no unified view of availability",
      "9,000+ venue records in a CRM disconnected from the booking calendar",
      "Contracts built by hand from the booking calendar",
    ],
    outcomePoints: [
      "Booking time: 13 minutes to 1:10",
      "Contract entry: 1:15 to about 5 seconds",
      "90% of the team uses it every day",
    ],
    aiTools: ["Claude Code", "Claude"],
    bentoLayout: "hero-pair" as const,
    bentoMedia: [
      { type: "component" as const, componentId: "yonas-reel", alt: "Yonas Media — the working booking tool" },
      { type: "component" as const, componentId: "tour-dates", alt: "Choosing tour dates", color: "yonas" as const },
      { type: "component" as const, componentId: "venue-search", alt: "Venue search" },
    ],
    mediaInsertIndex: 4,
    sections: [
      {
        heading: "The Hidden Cost",
        body: "One booking question took Ben 13 minutes, and he gets 10 to 15 a day. Kylie spent 1:15 retyping each show for its contract.",
        customComponent: "journey-maps",
        customComponentLayout: "side-by-side",
      },
      {
        heading: "Built Around How They Think",
        body: "Ben thinks in dates, so the date comes first. Kylie kept retyping venues, so one search fills them in.",
        imageRow: true,
        imageCarousel: [
          {
            src: "/images/yonas-media/sketch-calendar-first.webp",
            alt: "Calendar-first layout direction",
            caption: {
              label: "Calendar-first layout.",
              body: "Artists on a month view.",
            },
          },
          {
            src: "/images/yonas-media/sketch-date-first.webp",
            alt: "Date-first filter view",
            caption: {
              label: "Date-first filter.",
              body: "Every question starts with a date.",
            },
          },
          {
            src: "/images/yonas-media/sketch-venue-search.webp",
            alt: "Venue name autocomplete directions",
            caption: {
              label: "Venue autocomplete.",
              body: "One search fills in the city, state and country.",
            },
          },
        ],
      },
      {
        heading: "Finding the Visual Language",
        body: "We tried three looks.",
        imageCarousel: [
          {
            src: "/images/yonas-media/visual-direction-1.webp",
            alt: "Neo-Swiss visual direction",
            selected: false,
            caption: {
              label: "Neo-Swiss.",
              body: "Precise, but too stark.",
            },
          },
          {
            src: "/images/yonas-media/visual-direction-2.webp",
            alt: "Cyber-tactical / gaming visual direction",
            selected: false,
            caption: {
              label: "Cyber-Tactical.",
              body: "High energy, but too dark.",
            },
          },
          {
            src: "/images/yonas-media/visual-direction-3.webp",
            alt: "Refined industrial visual direction — selected",
            selected: true,
            caption: {
              label: "Refined Industrial.",
              body: "Light, with one accent color. The winner.",
            },
          },
        ],
        imageCarouselFit: "contain",
      },
      {
        heading: "Built to Be Used",
        body: "The team used it while I was still building, so feedback took minutes instead of days.",
        bodyExtra: "The old sheets had eight to ten columns. I kept only the ones they use every day.",
        customComponent: "yonas-mvp-table",
      },
      {
        heading: "A New Baseline",
        body: "Two weeks after launch, we timed it again.",
        bodyExtra: "We also learned they needed date ranges, not single dates.",
      },
    ],
    ctaText: "It’s live and used every day. Want to see what’s next?",
    ctaButtonLabel: "Let\u2019s talk",
    nextSlug: "work/akqaqt",
    nextTitle: "AKQA",
  },
  {
    slug: "work/akqaqt",
    picture: {
      src: "/images/openers/akqa-title.webp", width: 1600, height: 921, wide: "/images/openers/akqa-title-wide.webp",
      phone: { at: "88% 60%", zoom: 100, bright: 66, color: 85, circles: [[12, 48, 50, 78, 86], [52, 46, 51.5, 74, 90], [42.6, 70.1, 17, 44, 93], [18.7, 92.9, 50, 72, 85], [28.9, 71.4, 42, 62, 90], [2, 106, 52, 50, 86], [36, 20, 36, 52, 95]] },
      desktop: { at: "60% 54%", zoom: 110, bright: 66, color: 85, circles: [[8, 48, 22, 80, 84], [25, 60, 22, 74, 88], [51.7, 45.4, 20, 72, 91], [12, 94, 26, 70, 85], [34, 88, 22, 66, 90], [54, 66, 30, 50, 94], [0, 108, 22, 50, 86]] },
    },
    outcomes: [
      { trend: "fewer", from: 5, to: 1, label: "step to find miles", note: "Down from 5" },
    ],
    title: "AKQA — Unifying the Airline Agent Workflow",
    subtitle: "A streamlined experience for managing creative projects at scale.",
    meta: {
      company: "AKQA",
      role: "Lead Product Designer",
      projectType: "Service Design, Desktop",
      year: "2022",
    },
    brief: "Delta wanted shorter customer calls. Specialists were juggling several tools while they talked.",
    problem:
      "Average call length was too high. Users were navigating multiple tools while on calls with customers and repeating tasks while trying to resolve customer problems.",
    outcome:
      "Reduced steps to access Miles data from five to one. Eliminated the most common repeated task: checking flight details.",
    problemPoints: [
      "Average call length was too high:",
      "Users were navigating multiple tools while on calls with customers",
      "Users were repeating tasks while trying to resolve customer problems",
    ],
    outcomePoints: [
      "Steps to access miles: 5 to 1",
    ],
    bentoMedia: [
      { type: "component", componentId: "cancel-flow", alt: "Cancel flow walkthrough", frame: "laptop" },
      { type: "component", componentId: "akqa-miles", alt: "Miles, counted up by kind" },
      { type: "component", componentId: "akqa-refund", alt: "A refund worked out as a passenger comes off the trip" },
    ],
    sections: [
      {
        heading: "In the Field",
        body: "In Dallas, I watched live calls and mapped every tool switch.",
        imageLabel: "Task analysis / research artifacts",
        imageSrc: "/images/akqa/task-analysis.webp",
      },
      {
        heading: "Laying the Groundwork",
        body: "One session matched what specialists needed with what the business needed.",
        imageLabel: "UX Strategy Blueprint",
        imageSrc: "/images/akqa/ux-strategy-blueprint.webp",
      },
      {
        heading: "Two Directions",
        body: "Show everything at once, or the right thing at the right moment?",
        imageLabel: "Early concept wireframes",
        imageSrc: "/images/akqa/early-concepts.webp",
      },
      {
        heading: "Specialists Set Us Straight",
        body: "Specialists didn’t mind a busy screen. They minded irrelevant information. The right thing at the right moment won.",
        imageLabel: "Annotated wireframes + feedback",
        imageSrc: "/images/akqa/annotated-feedback.webp",
      },
    ],
    nextSlug: "work/cdlxqt",
    nextTitle: "Cardlytics",
  },
  {
    slug: "work/cdlxqt",
    picture: {
      src: "/images/openers/cardlytics-title.webp", width: 1344, height: 756,
      phone: { at: "30% 50%", zoom: 100, bright: 82, color: 0, circles: [[16, 46, 50, 60, 85], [56, 46, 48, 62, 90], [84, 36, 30, 50, 93], [18, 86, 56, 56, 85], [60, 90, 44, 58, 90], [4, 104, 50, 40, 86], [38, 24, 36, 36, 95]] },
      desktop: { at: "50% 42%", zoom: 100, bright: 85, color: 0, circles: [[9, 46, 20, 58, 84], [28, 38, 19, 54, 88], [46, 50, 18, 58, 91], [59, 32, 26.5, 92, 94], [14, 92, 24, 54, 85], [36, 86, 18, 48, 91], [3, 108, 22, 40, 86]] },
    },
    outcomes: [
      { trend: "up", from: 0, to: 75, unit: "percent", label: "higher task efficiency" },
      { trend: "down", from: 0, to: 45, unit: "percent", label: "backlog reduction" },
    ],
    title: "Cardlytics \u2014 Streamlining Validation for Data Scientists",
    subtitle: "Transforming raw transaction data into actionable marketing insights.",
    meta: {
      company: "Cardlytics",
      role: "Sr UX Designer / Researcher",
      projectType: "Service Design, Desktop",
      year: "2020",
    },
    brief: "Data scientists checked their data by hand, then waited up to three weeks to learn if they were right.",
    problem:
      "Data scientists were manually seeking out sources of truth when checking transaction data. Users waited up to three weeks for their data cleaning work to be verified.",
    outcome:
      "Increased task efficiency by 75%. Decreased backlog items by 45%.",
    bentoLayout: "hero-split",
    // Just the main flow: the validation tool on the desktop it was built for
    bentoMedia: [
      { type: "component", componentId: "validation-queue", alt: "The validation tool: working through the queue", frame: "laptop" },
    ],
    problemPoints: [
      "Data scientists were manually seeking out sources of truth when checking transaction data",
      "Users waited up to three weeks for their data cleaning work to be verified",
    ],
    outcomePoints: [
      "Increased task efficiency by 75%",
      "Decreased backlog items by 45%",
    ],
    metrics: [
      { value: "75%", label: "increase in task efficiency" },
      { value: "45%", label: "decrease in backlog items" },
    ],
    sections: [
      {
        heading: "Choosing the Right Problem",
        body: "Design, product and engineering ranked problems by impact and effort.",
        imageLabel: "Impact / effort prioritization matrix",
        imageSrc: "/images/cdlx/impact-effort-matrix.webp",
      },
      {
        heading: "Into the Work",
        body: "I watched data scientists work, and we mapped what was broken together.",
        imageLabel: "Journey map \u2014 Rate the Data Scientist",
        imageSrc: "/images/cdlx/journey-map.webp",
      },
      {
        heading: "Drawing Clear Lines",
        body: "Data scientists sorted what belonged in which tool, which ended the debates.",
        imageLabel: "Card sorting \u2014 Bin / Rabbit Queue / Turtle Queue",
        imageSrc: "/images/cdlx/card-sort.webp",
      },
      {
        heading: "Two Approaches",
        body: "Suggest a match, or walk people through each decision? We tested both.",
        imageLabel: "Use case concept screens",
        imageSrc: "/images/cdlx/use-case-concepts.webp",
      },
    ],
    solutionHeading: "One Source of Truth",
    solutionBody: "Search, review and approve in one place. Every match comes with a confidence score.",
    solutionComponent: "validation-queue",
    nextSlug: "work/atqt",
    nextTitle: "Autotrader",
  },
  {
    slug: "work/atqt",
    picture: {
      src: "/images/openers/autotrader-title.webp", width: 1600, height: 1600, wide: "/images/openers/autotrader-title-wide.webp",
      phone: { at: "60% 29%", zoom: 226, bright: 72, color: 150, circles: [[14, 44, 40, 80, 86], [54, 48, 38, 76, 90], [82, 58, 14, 62, 93], [20, 88, 68, 76, 85], [62, 86, 52, 92, 90], [94, 96, 34, 50, 90], [40, 20, 36, 58, 95]] },
      desktop: { at: "20% 6%", zoom: 100, bright: 80, color: 95, circles: [[8, 46, 23, 78, 84], [26, 54, 21, 74, 88], [43, 36, 19, 72, 92], [57, 50, 35.5, 92, 95], [14, 92, 24, 70, 85], [37, 86, 13, 66, 90], [1, 108, 32, 50, 86]] },
    },
    outcomes: [
      { trend: "up", from: 0, to: 10, unit: "percent", label: "more conversions" },
      { trend: "up", from: 0, to: 8, unit: "percent", label: "higher filter engagement" },
      { trend: "down", from: 0, to: 3, unit: "percent", label: "lower bounce rate" },
    ],
    title: "Autotrader — Improving Filter Discoverability for Car Buyers",
    subtitle: "Helping users find the right car faster through smarter filter design.",
    meta: {
      company: "Autotrader",
      role: "UX Squad Lead / Interaction Designer",
      projectType: "B2C, Web & Native iOS / Android",
      year: "2019",
    },
    brief: "65% of people on Autotrader’s results page ignored the filters, and 45% left.",
    problem:
      "Users were not engaging with search filters. 65% of users ignored filters entirely and 45% bounced from the results page.",
    outcome:
      "Increased filter engagement by 8%. Decreased bounce rate by 3%. Increased conversions by 10%.",
    bentoLayout: "hero-split",
    bentoMedia: [
      { type: "component", componentId: "accord-search", alt: "Search results: pick Accord, the filter drops in, on to the trims", frame: "desktop" },
      { type: "image", src: "/images/autotrader/at-mobile-2-screen.webp", frame: "phone", alt: "Search filters" },
      { type: "image", src: "/images/autotrader/at-mobile-3-screen.webp", frame: "phone", alt: "Home screen" },
    ],
    problemPoints: [
      "Users were not using filters to refine search results",
      "Results page bounce rate was higher than the 45% benchmark",
    ],
    outcomePoints: [
      "Increased filter engagement by 8%",
      "Decreased bounce rate by 3%",
      "Increased conversions by 10%",
    ],
    metrics: [
      { value: "8%", label: "increase in filter engagement" },
      { value: "3%", label: "decrease in bounce rate" },
      { value: "10%", label: "increase in conversions" },
    ],
    sections: [
      {
        heading: "Prioritizing the Right Problem",
        body: "Of the problems we could realistically fix, filters were one of the biggest.",
        imageLabel: "Bullseye / squad strategy diagram",
        imageSrc: "/images/autotrader/bullseye-diagram.webp",
      },
      {
        heading: "What the Data Told Us",
        body: "People who picked a make and a model were the most likely to convert. But the filters that worked were buried.",
        imageLabel: "Analytics / search results page with filter UI",
        videoSrc: "/videos/AT-filter-scroll.mov",
        videoRebuild: "filter-scroll",
      },
      {
        heading: "Two Directions",
        body: "I sketched two ways to surface the right filters, and we tested both.",
        imageLabel: "Lo-fi concept screens",
        images: [
          { src: "/images/autotrader/concept-a.png", label: "Direction A" },
          { src: "/images/autotrader/concept-b.png", label: "Direction B" },
        ],
      },
      {
        heading: "Built to Last",
        body: "I stayed until it was live, and left every component ready for the design system.",
        customComponent: "filter-tile-spec",
      },
    ],
    solutionHeading: "Final Design",
    solutionBody: "Suggested filters, starting with make and model. In testing, 80% of people used them first.",
    solutionImages: [
      { src: "/images/autotrader/final-design.webp", label: "Suggested filters \u2014 final design" },
    ],
    solutionInsertIndex: 4,
    nextSlug: "work/homedepot",
    nextTitle: "The Home Depot",
  },
];

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find((cs) => cs.slug === slug);
}
