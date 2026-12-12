import { expect, test } from "@playwright/test";
import { PAGES, scrollThrough, watchErrors } from "./helpers";

// Every page loads, shows a heading, throws nothing, and fits the screen sideways
for (const path of PAGES) {
  test(`${path} loads clean`, async ({ page }) => {
    const errors = watchErrors(page);
    const response = await page.goto(path, { waitUntil: "networkidle" });
    expect(response?.status(), "status").toBeLessThan(400);
    await expect(page.locator("h1").first()).toBeVisible();
    await scrollThrough(page);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow, "nothing spills off the side").toBeLessThanOrEqual(1);
    expect(errors, "errors in the page").toEqual([]);
  });
}
