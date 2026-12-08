import type { CaseStudy } from "@/lib/types";

export const caseStudies: CaseStudy[] = [
  {
    slug: "work/homedepot",
    outcomes: [
      { trend: "down", from: 0, to: 65, unit: "percent", label: "less time on task" },
      { trend: "up", from: 1, to: 4, label: "out of 5 for confidence", note: "Up from 1" },
    ],
    title: "The Home Depot \u2014 Rethinking Job Search for Skilled Tradespeople",
    subtitle: "Identifying and validating opportunity areas for the Path to Pro Network candidate experience.",
    meta: {
      company: "The Home Depot",
      role: "Staff UX Designer (Contract)",
      projectType: "B2B2C \u00b7 Mobile, Web",
      year: "2025\u20132026",
    },
    brief: "Path to Pro is a job marketplace for skilled trades. Its candidate experience hadn’t been touched in two years, and the research about it hadn’t been acted on.\n\nI was the only designer, working closely with a product manager and a researcher. The question was where to start.",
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
      "Onboarding time on task reduced by 65%",
      "Candidate confidence in the job application flow improved from 1 (not confident) to 4 (very confident) out of 5",
      "All 3 directions moved into the FY26 roadmap",
    ],
    aiTools: ["NotebookLM", "Gemini", "Figma Make"],
    bentoLayout: "side-by-side",
    bentoMedia: [
      { type: "component", componentId: "apply-flow", alt: "Apply flow", scale: 0.8 },
      { type: "component", componentId: "profile-builder", alt: "Profile builder", scale: 0.8 },
    ],
    sections: [
      {
        heading: "Earlier on Pro Network",
        body: "Before this project, I simplified the landing page: a stronger call to action, quick search, and clearer candidate cards. The data science team compared revenue before and after, and measured a $6M lift.",
      },
      {
        heading: "Reading the Landscape",
        body: "We didn’t know how competitors served candidates, so I compared them with us, from navigation to job quality. I used NotebookLM to ask questions of all the existing research.",
        customComponent: "competitive-grid",
      },
      {
        heading: "Where the Work Was",
        body: "We knew candidates were struggling, but not <em>where</em>. I ran a design sprint to find out. Research, product and engineering reviewed the evidence and dot-voted on the biggest risks. Three areas rose to the top.",
        customComponent: "sprint-structure",
      },
      {
        heading: "Finding a Strong Signal",
        body: "Development slowed around Thanksgiving, so the product manager and I used the time to test those three areas.",
        bodyExtra: "I planned the research with Gemini, built competing prototypes in Figma Make, and put them in front of real tradespeople. It took two and a half weeks instead of a month or more.\n\nOur bar was 80% of people getting excited without being asked. Prompted answers only tell you what people will tolerate.\n\nOne lesson: we asked for years of experience right beside each skill, and people missed it. Splitting it into two steps fixed it immediately.\n\nThe winner was an AI-assisted profile builder. Every single participant got excited, unprompted, and it shaped the FY26 roadmap.",
        inlineComponent: { id: "onboarding-wireframes", afterParagraph: 1 },
        customComponent: "prototypes",
      },
      {
        heading: "What Didn\u2019t Ship",
        body: "One thing we tested never made it into the product. Pick someone, or pull the handle.",
        customComponent: "years-hood",
      },
    ],
    ctaText: "This work is on The Home Depot’s FY26 roadmap. I’m happy to walk you through the findings and prototypes.",
    ctaButtonLabel: "Let\u2019s talk",
    ctaButtonHref: "mailto:ernestleeson@gmail.com",
    nextSlug: "work/yonas-media",
    nextTitle: "Yonas Media",
  },
  {
    slug: "work/yonas-media",
    outcomes: [
      { trend: "down", from: 780, to: 70, unit: "clock", label: "to book", note: "Down from 13 minutes" },
      { trend: "down", from: 75, to: 5, unit: "clock", label: "to enter a contract", note: "Down from 1:15" },
      { trend: "up", from: 0, to: 90, unit: "percent", label: "use it every day" },
    ],
    title: "Yonas Media \u2014 Collapsing a 13-Minute Workflow for a Music Booking Team",
    subtitle: "A custom booking system replacing 15 spreadsheets and two disconnected venue databases for a music management company\u2019s full team.",
    meta: {
      company: "Yonas Media",
      role: "Solo Designer, Developer & Project Lead",
      projectType: "Enterprise",
      year: "2026",
    },
    brief: "I went looking for a real company with a real problem I could solve end to end: define it, design it, build it.\n\nYonas Media manages about 15 touring artists. Booking ran on 15 spreadsheets, a separate database of 9,000 venues, and word of mouth. Ben, the owner, needed every artist, date and venue in one place.",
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
    bentoLayout: "hero-split" as const,
    bentoMedia: [
      { type: "component" as const, componentId: "yonas-reel", alt: "Yonas Media — the working booking tool" },
      { type: "image" as const, src: "/images/yonas-media/sketch-calendar-first.png", alt: "An early sketch of the calendar" },
      { type: "image" as const, src: "/images/yonas-media/visual-direction-3.png", alt: "The visual direction we chose" },
    ],
    mediaInsertIndex: 4,
    sections: [
      {
        heading: "The Hidden Cost",
        body: "Before writing code, we timed the work. One booking inquiry took Ben 13 minutes, and he gets 10 to 15 a day. Then Kylie spent 1:15 retyping each confirmed show for its contract. Those were the numbers to beat.",
        customComponent: "journey-maps",
        customComponentLayout: "side-by-side",
      },
      {
        heading: "Built Around How They Think",
        body: "I worked with Ben and Kylie, listening for how they think, not just what they asked for. That led to two ideas: start with the date, and make venues searchable.",
        imageCarousel: [
          {
            src: "/images/yonas-media/sketch-calendar-first.png",
            alt: "Calendar-first layout direction",
            caption: {
              label: "Calendar-first layout.",
              body: "Ben thinks in calendars, not lists. This sketch put artists on a month view.",
            },
          },
          {
            src: "/images/yonas-media/sketch-date-first.png",
            alt: "Date-first filter view",
            caption: {
              label: "Date-first filter.",
              body: "Every inquiry starts with a date, so the date comes first.",
            },
          },
          {
            src: "/images/yonas-media/sketch-venue-search.png",
            alt: "Venue name autocomplete directions",
            caption: {
              label: "Venue autocomplete.",
              body: "Kylie typed venue, city, state and country by hand, and they came out wrong. One search fills in all of it.",
            },
          },
        ],
      },
      {
        heading: "Finding the Visual Language",
        body: "A quick moodboard with the team showed what they use, what they admire, and how this should feel: confident and practical.",
        imageCarousel: [
          {
            src: "/images/yonas-media/visual-direction-1.png",
            alt: "Neo-Swiss visual direction",
            selected: false,
            caption: {
              label: "Neo-Swiss.",
              body: "Inspired by Linear and Vercel. Precise, but too stark to look at all day.",
            },
          },
          {
            src: "/images/yonas-media/visual-direction-2.png",
            alt: "Cyber-tactical / gaming visual direction",
            selected: false,
            caption: {
              label: "Cyber-Tactical.",
              body: "Inspired by Discord, Twitch and Palantir. High energy, but too dark for daytime.",
            },
          },
          {
            src: "/images/yonas-media/visual-direction-3.png",
            alt: "Refined industrial visual direction — selected",
            selected: true,
            caption: {
              label: "Refined Industrial.",
              body: "Inspired by Basecamp and Stripe. Light, with one accent color. We kept lightening it until it felt right.",
            },
          },
        ],
        imageCarouselFit: "contain",
      },
      {
        heading: "Built to Be Used",
        body: "I designed it and built it, so feedback took minutes instead of days. The team used a beta while I was still building. It had to be reliable before it was perfect.",
        bodyExtra: "The old sheets had eight to ten columns, and the team was attached to them. I pushed back, because the scrolling slowed them down. Only the columns they use every day stayed.",
        customComponent: "yonas-mvp-table",
      },
      {
        heading: "A New Baseline",
        body: "Two weeks after launch, we timed the same tasks again.",
        bodyExtra: "We also learned they needed date ranges, not single dates. Routing a tour rarely comes down to one day.",
      },
    ],
    ctaText: "It’s live, used every day, and in its second round of work. Want to see what’s next?",
    ctaButtonLabel: "Let\u2019s talk",
    nextSlug: "work/akqaqt",
    nextTitle: "AKQA",
  },
  {
    slug: "work/akqaqt",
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
    brief: "Delta asked AKQA to shorten customer calls. Specialists were juggling several tools while they talked.",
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
      { type: "video", src: "/videos/AKQA-cancel-flow.mov", alt: "Cancel flow walkthrough", scale: 1.08, translateY: 30 },
      { type: "image", src: "/images/akqa/cs-specialist-mobile.png", alt: "CS specialist mobile view" },
      { type: "video", src: "/videos/AKQA-data-viz-animation.mov", alt: "Data viz animation" },
    ],
    sections: [
      {
        heading: "In the Field",
        body: "I went to the Dallas hub, watched specialists on live calls, and mapped every tool switch and repeated lookup.",
        imageLabel: "Task analysis / research artifacts",
        imageSrc: "/images/akqa/task-analysis.png",
      },
      {
        heading: "Laying the Groundwork",
        body: "I ran a UX Strategy Blueprint session to match what specialists needed with what the business needed. When it was time to choose a direction, it pointed the way.",
        imageLabel: "UX Strategy Blueprint",
        imageSrc: "/images/akqa/ux-strategy-blueprint.png",
      },
      {
        heading: "Two Directions",
        body: "Specialists’ most repeated task was removing passengers from a flight, and it meant leaving their main tool. “Single” showed everything at once. “Flo” showed the right thing at the right moment.",
        imageLabel: "Early concept wireframes",
        imageSrc: "/images/akqa/early-concepts.png",
      },
      {
        heading: "Specialists Set Us Straight",
        body: "Specialists told us a busy screen wasn’t the problem. Irrelevant information was. Flo won, and we refined it around what they said.",
        imageLabel: "Annotated wireframes + feedback",
        imageSrc: "/images/akqa/annotated-feedback.png",
      },
    ],
    nextSlug: "work/cdlxqt",
    nextTitle: "Cardlytics",
  },
  {
    slug: "work/cdlxqt",
    outcomes: [
      { trend: "up", from: 0, to: 75, unit: "percent", label: "more efficient" },
      { trend: "down", from: 0, to: 45, unit: "percent", label: "smaller backlog" },
    ],
    title: "Cardlytics \u2014 Streamlining Validation for Data Scientists",
    subtitle: "Transforming raw transaction data into actionable marketing insights.",
    meta: {
      company: "Cardlytics",
      role: "Sr UX Designer / Researcher",
      projectType: "Service Design, Desktop",
      year: "2020",
    },
    brief: "Data scientists hunted for sources of truth by hand, then waited up to three weeks to learn if their work was right.",
    problem:
      "Data scientists were manually seeking out sources of truth when checking transaction data. Users waited up to three weeks for their data cleaning work to be verified.",
    outcome:
      "Increased task efficiency by 75%. Decreased backlog items by 45%.",
    bentoLayout: "hero-pair",
    bentoMedia: [
      { type: "video", src: "/videos/CDLX-TQ-animation.mov", alt: "TQ animation", scale: 0.83, translateY: -55 },
      { type: "image", src: "/images/cdlx/journey-map.png", alt: "Journey map made with the data scientists" },
      { type: "video", src: "/videos/CDLX-analytics-animation.mov", alt: "Analytics animation" },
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
        body: "I ran a prioritization exercise with design, product and engineering, weighing impact against effort, and users against the business.",
        imageLabel: "Impact / effort prioritization matrix",
        imageSrc: "/images/cdlx/impact-effort-matrix.png",
      },
      {
        heading: "Into the Work",
        body: "I interviewed data scientists, then watched them work. We built the journey map together, so everyone agreed on what was broken and how it felt.",
        imageLabel: "Journey map \u2014 Rate the Data Scientist",
        imageSrc: "/images/cdlx/journey-map.png",
      },
      {
        heading: "Drawing Clear Lines",
        body: "Several tools shared the same pain points. In a card sort, data scientists decided what belonged where, which ended the debates about overlap.",
        imageLabel: "Card sorting \u2014 Bin / Rabbit Queue / Turtle Queue",
        imageSrc: "/images/cdlx/card-sort.png",
      },
      {
        heading: "Two Approaches",
        body: "One concept suggested matches with a confidence score. The other walked people through each decision. We tested both.",
        imageLabel: "Use case concept screens",
        imageSrc: "/images/cdlx/use-case-concepts.png",
      },
    ],
    solutionHeading: "One Source of Truth",
    solutionBody: "One place to search, review and approve. Matches come with a confidence score, and approved ones go straight to the purchase graph. It replaced lookups that took hours a day.",
    solutionImages: [
      { src: "/images/cdlx/final-design-screen.png", label: "Validation tool \u2014 queue view" },
    ],
    nextSlug: "work/atqt",
    nextTitle: "Autotrader",
  },
  {
    slug: "work/atqt",
    outcomes: [
      { trend: "up", from: 0, to: 10, unit: "percent", label: "more conversions" },
      { trend: "up", from: 0, to: 8, unit: "percent", label: "more filter use" },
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
    bentoLayout: "hero-triple",
    bentoMedia: [
      { type: "video", src: "/videos/AT-SRP-filters.mov", alt: "SRP filters walkthrough", loopDelay: 1000 },
      { type: "image", src: "/images/autotrader/at-mobile-1.png", alt: "Search results" },
      { type: "image", src: "/images/autotrader/at-mobile-2.png", alt: "Search filters" },
      { type: "image", src: "/images/autotrader/at-mobile-3.png", alt: "Home screen" },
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
        body: "Our squad used a bullseye diagram to sort priorities. Filters were one of the biggest problems we could realistically fix.",
        imageLabel: "Bullseye / squad strategy diagram",
        imageSrc: "/images/autotrader/bullseye-diagram.png",
      },
      {
        heading: "What the Data Told Us",
        body: "People who picked a make and a model were the most likely to convert. But the filters that worked were buried among ones that didn’t.",
        imageLabel: "Analytics / search results page with filter UI",
        videoSrc: "/videos/AT-filter-scroll.mov",
      },
      {
        heading: "What Users Told Us",
        body: "Testing agreed. People felt overwhelmed the moment they arrived. They didn’t know where to start, so most didn’t.",
        quotes: [
          "I\u2019m not sure which filters to use..",
          "What\u2019s a \u2018drive type\u2019?",
        ],
        portraitSrc: "/images/autotrader/ernest-portrait.png",
      },
      {
        heading: "Two Directions",
        body: "How do you surface the right filters without overwhelming people? I sketched two directions, built a weighted decision matrix for the squad, and we tested both.",
        imageLabel: "Lo-fi concept screens",
        images: [
          { src: "/images/autotrader/concept-a.png", label: "Direction A" },
          { src: "/images/autotrader/concept-b.png", label: "Direction B" },
        ],
      },
      {
        heading: "Built to Last",
        body: "I stayed past the handoff: set principles for engineering, filled gaps, and stuck around until it was live and working.",
        imageLabel: "Component spec / delivery documentation",
        imageSrc: "/images/autotrader/component-spec.png",
      },
    ],
    solutionHeading: "Final Design",
    solutionBody: "Suggested filters at the top of the page, based on how you got there, starting with make and model. In testing, 80% of people used them first, and 75% moved on to the sidebar without confusion.",
    solutionImages: [
      { src: "/images/autotrader/final-design.png", label: "Suggested filters \u2014 final design" },
    ],
    solutionInsertIndex: 4,
    nextSlug: "work/homedepot",
    nextTitle: "The Home Depot",
  },
];

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find((cs) => cs.slug === slug);
}
