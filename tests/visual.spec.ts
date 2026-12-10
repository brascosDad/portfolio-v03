import { expect, test } from "@playwright/test";

// The key pieces at rest, compared with saved pictures. Motion is turned off (people who
// ask for less motion get each piece's resting frame), so the pictures hold still.
// Run with `npm run test:visual`; refresh the pictures on purpose with
// `npm run test:visual -- --update-snapshots`.
test.use({ reducedMotion: "reduce" });

const PIECES = [
  { name: "hero", path: "/", find: "section >> nth=0" },
  { name: "home-depot-card", path: "/", find: "[data-color='homedepot']" },
  { name: "yonas-tasks", path: "/", find: "[aria-label^='Leftover tasks: click']" },
  { name: "akqa-refund", path: "/", find: "[aria-label^='Removing John Smith']" },
  { name: "cardlytics-tool", path: "/", find: "[aria-label^='The validation tool']" },
  { name: "autotrader-search", path: "/", find: "[aria-label^='Autotrader search']" },
  { name: "concept-picker", path: "/work/homedepot", find: ".cutout:has-text('Which screen helps you choose')" },
];

for (const piece of PIECES) {
  test(`${piece.name} looks right @visual`, async ({ page }, info) => {
    await page.goto(piece.path, { waitUntil: "networkidle" });
    const el = page.locator(piece.find).first();
    await el.scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await expect(el).toHaveScreenshot(`${piece.name}-${info.project.name}.png`, { maxDiffPixelRatio: 0.02, animations: "disabled" });
  });
}
