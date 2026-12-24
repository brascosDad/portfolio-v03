// The design system's rules, as code. Runs before every build (see "prebuild"),
// so a page that breaks a rule can't ship.
//
//   npm run check:design            fail on any violation
//   npm run check:design -- --json  print counts (used for the baseline)
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.env.DS_ROOT ?? process.cwd();

// Recreations of other companies' products. They carry that product's own
// look on purpose, so the site's rules don't apply.
const EXEMPT = [
  "src/components/homedepot/ApplyFlowPrototype",
  "src/components/homedepot/ProfileBuilderPrototype",
  "src/components/homedepot/ConceptScreens",
  "src/components/homedepot/OnboardingWireframes",
  "src/components/yonas-media/YonasMvpTable",
  "src/components/yonas-media/reel/",
  "src/components/cardlytics/",
  "src/components/akqa/",
  "src/components/autotrader/",
];

export const RULES = [
  {
    id: "color",
    why: "Use a color token (text-accent, bg-bg-secondary…), not a hex value.",
    find: /#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\(/g,
  },
  {
    id: "type-size",
    why: "Use one of the five type styles: text-h1, text-h2, text-body, text-small, text-eyebrow.",
    find: /\btext-\[[\d.]+(?:px|rem)\]|\btext-(?:xs|sm|base|lg|xl|[2-9]xl)\b|fontSize:/g,
  },
  {
    id: "type-weight",
    why: "Two weights only: regular, and font-bold.",
    find: /\bfont-(?:thin|light|medium|semibold|extrabold|black)\b|fontWeight:/g,
  },
  {
    id: "spacing",
    why: "Space comes from the scale: 5, 10, 15, 20, 30, 40, 50, 60, 80, 100, 120, 160, 200.",
    find: /(?<![\w-])-?(?:[mp][trblxy]?|gap(?:-[xy])?|space-[xy])-(?:\[[\d.]+(?:px|rem)\]|(?!(?:0|5|10|15|20|30|40|50|60|80|100|120|160|200)(?![\d.]))\d[\d.]*)/g,
  },
  {
    id: "radius",
    why: "Corners: rounded-sm, rounded-md, rounded-lg or rounded-full.",
    find: /\brounded(?:-[trbl]{1,2})?-(?:\[|xl|[2-4]xl)|borderRadius:/g,
  },
  {
    id: "button",
    why: "Use <ButtonLink> instead of writing the button out again.",
    find: /\bbg-accent-bold\b/g,
    except: "src/components/button-link.tsx",
  },
  {
    id: "token-size",
    why: "This size is on the scale, so use its token: w-20, not w-[20px].",
    find: /(?<![\w-])(?:w|h|size|top|right|bottom|left|inset(?:-[xy])?|(?:min|max)-[wh]|basis)-\[(?:0|5|10|15|20|30|40|50|60|80|100|120|160|200)px\]/g,
  },
  {
    id: "cutout",
    why: "Gray surfaces are paper cutouts. Use <Window> or the cutout class so the shadow comes from the token.",
    find: /\bshadow-\[|\bshadow-(?:sm|md|lg|xl|2xl)\b|boxShadow:|rounded-md[^"`]*bg-bg-secondary|bg-bg-secondary[^"`]*rounded-md/g,
  },
];

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.tsx$/.test(name) ? [path] : [];
  });
}

const found = [];
for (const path of files(join(ROOT, "src"))) {
  const file = relative(ROOT, path).replaceAll("\\", "/");
  if (EXEMPT.some((dir) => file.startsWith(dir))) continue;
  readFileSync(path, "utf8").split("\n").forEach((line, i) => {
    if (/^\s*(\/\/|\*|\{\/\*)/.test(line)) return;
    for (const rule of RULES) {
      if (rule.except === file) continue;
      for (const match of line.matchAll(rule.find)) {
        found.push({ rule: rule.id, file, line: i + 1, text: match[0].slice(0, 60) });
      }
    }
  });
}

const add = (rule, file, line, text) => found.push({ rule, file, line, text: text.trim().slice(0, 60) });

// Plain .ts files can carry colors too. The 3D engine bay names its materials' colors in
// its own code, and a product's own token file is that product's.
const COLOR = RULES.find((r) => r.id === "color").find;
const plain = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? plain(path) : /\.ts$/.test(name) ? [path] : [];
});
for (const path of plain(join(ROOT, "src"))) {
  const file = relative(ROOT, path).replaceAll("\\", "/");
  if (file === "src/lib/engine-bay.ts" || EXEMPT.some((dir) => file.startsWith(dir))) continue;
  readFileSync(path, "utf8").split("\n").forEach((line, i) => {
    if (/^\s*(\/\/|\*)/.test(line)) return;
    for (const m of line.matchAll(COLOR)) add("color", file, i + 1, m[0]);
  });
}

// The stylesheet. A hex color may only appear where a token is named (--ink-pencil: #5C5C5C).
// Type below the smallest style is only for words stamped on the hood's machinery.
RULES.push(
  { id: "css-color", why: "Name the color as a token first (--color-…: #…), then use var()." },
  { id: "css-type", why: "Use var(--text-…). Only .hood-label and .hood-title are smaller." },
);
const css = readFileSync(join(ROOT, "src/app/globals.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
css.split("\n").forEach((line, i) => {
  for (const m of line.matchAll(/([\w-]+)\s*:\s*([^;{}]*#[0-9a-fA-F]{3,8}\b[^;{}]*)/g)) if (!m[1].startsWith("--")) add("css-color", "src/app/globals.css", i + 1, m[0]);
  if (!/\.hood-(?:label|title)/.test(line)) for (const m of line.matchAll(/font-size:\s*[\d.]+(?:px|rem)/g)) add("css-type", "src/app/globals.css", i + 1, m[0]);
});

const counts = Object.fromEntries(RULES.map((r) => [r.id, found.filter((f) => f.rule === r.id).length]));
counts.total = found.length;

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(counts, null, 2));
} else if (found.length) {
  for (const rule of RULES) {
    const hits = found.filter((f) => f.rule === rule.id);
    if (!hits.length) continue;
    console.error(`\n${rule.id}: ${rule.why}`);
    hits.forEach((h) => console.error(`  ${h.file}:${h.line}  ${h.text}`));
  }
  console.error(`\n${found.length} design system violations.`);
  process.exit(1);
} else {
  console.log("Design system: no violations.");
}
