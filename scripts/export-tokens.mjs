// Writes public/design-system.json from globals.css, so an AI agent (or anyone)
// can read the site's tokens and rules without parsing the code.
import { readFileSync, writeFileSync } from "node:fs";

const css = readFileSync("src/app/globals.css", "utf8");
const block = (start) => {
  const from = css.indexOf(start);
  return css.slice(from, css.indexOf("\n}", from)).replace(/\/\*[\s\S]*?\*\//g, "");
};
const tokens = {};
for (const source of [block("@theme {"), block(":root {")]) {
  for (const [, name, value] of source.matchAll(/(--[\w-]+):\s*([^;]+);/g)) tokens[name] = value.replace(/\s+/g, " ").trim();
}
writeFileSync(
  "public/design-system.json",
  JSON.stringify(
    {
      name: "Ernest Son portfolio design system",
      rules: [
        "Colors come from --color-* tokens. No hex values in components.",
        "Five type styles: text-h1, text-h2, text-body, text-small, text-eyebrow.",
        "Two weights: regular and bold.",
        "Every gray surface is a Window (the cutout class). Its shadow is --shadow-cutout.",
        "Orange is for the waves, the main action and small accents.",
      ],
      components: ["Window", "Waves", "WaveField"],
      tokens,
    },
    null,
    2,
  ) + "\n",
);
