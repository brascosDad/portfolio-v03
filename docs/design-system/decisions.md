# Design decisions

Newest first. Each entry: what we chose, why, and what would change our mind.

## 2026-12-07: Rules are tests
The old DESIGN_SYSTEM.md said never to hardcode colors or sizes. The site did it anyway: 339 times (see `baseline.json`). Now `npm run check:design` blocks the build. Same lesson as the Fall Fest map.

## 2026-12-07: No MCP server yet
One site and one agent can read a file. `public/design-system.json` is generated on every build. Revisit when a second product (Fall Fest?) uses this system.

## 2026-12-07: Prototypes are exempt
The Home Depot and Yonas Media prototypes recreate other products, so they keep those products' fonts and colors. They aren't in the baseline count either.

## 2026-12-07: Five type styles
Down from 13 font sizes and 5 weights. If a page seems to need a sixth, simplify the page first.

## 2026-12-07: Waves move only on scroll
Constant motion behind text is hypnotic and hard to read past. With reduced motion on, they don't move and the hero doesn't pin.

## 2026-12-07: Hero rings drift

Replaces "Waves move only on scroll" in the hero. The first screen is one still window, so a slow drift (`--wave-drift`) shows it's alive. Scrolling still drives everything else, and reduced motion turns the drift off.
