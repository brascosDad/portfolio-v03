import { expect, test } from "@playwright/test";
import { siteData } from "../src/data/site";
import { PAGES } from "./helpers";

test.describe.configure({ mode: "serial" });

// Every link on the site goes somewhere real
test("internal links all resolve", async ({ page, request }, info) => {
  test.skip(info.project.name !== "desktop", "once is enough");
  const found = new Set<string>();
  for (const path of PAGES) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    const hrefs = await page.locator("a[href]").evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""));
    hrefs.filter((h) => h.startsWith("/") && !h.startsWith("//")).forEach((h) => found.add(h.split("#")[0] || "/"));
  }
  expect(found.size).toBeGreaterThan(3);
  for (const href of found) {
    const res = await request.get(href);
    expect(res.status(), href).toBeLessThan(400);
  }
});

test("email, LinkedIn and resume", async ({ page, request }, info) => {
  test.skip(info.project.name !== "desktop", "once is enough");
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator(`a[href="mailto:${siteData.email}"]`).first()).toBeAttached();
  await expect(page.locator(`a[href="${siteData.linkedIn}"]`).first()).toBeAttached();
  const resume = await request.get(siteData.resumeUrl);
  expect(resume.status(), "resume").toBe(200);
});

test("every case study links to the next one", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "once is enough");
  for (const path of PAGES.filter((p) => p.startsWith("/work/"))) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    const next = page.getByRole("link", { name: /next case study/i });
    await expect(next, path).toBeAttached();
    const href = await next.getAttribute("href");
    expect(href, path).toMatch(/^\/work\//);
  }
});
