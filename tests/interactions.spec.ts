import { expect, test } from "@playwright/test";
import { CHOICES } from "../src/data/tweak-choices";
import { setToken, watchErrors } from "./helpers";

test.describe("home page", () => {
  test("results count up to their real numbers", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const list = page.locator("ul.outcomes").first();
    await list.scrollIntoViewIfNeeded();
    await page.evaluate(() => scrollBy(0, 200));
    // Every number ends on what the screen reader is told
    await expect(async () => {
      const pairs = await list.locator("li").evaluateAll((lis) =>
        lis.map((li) => [li.querySelector("[data-number]")?.textContent?.trim(), li.querySelector(".sr-only")?.textContent?.trim()]),
      );
      for (const [shown, real] of pairs) expect(shown).toBe(real);
    }).toPass({ timeout: 40_000 });
  });

  test("the hood opens and shuts", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const gl = await page.evaluate(() => !!(document.createElement("canvas").getContext("webgl2") || document.createElement("canvas").getContext("webgl")));
    test.skip(!gl, "no 3D graphics on this machine; the hood can't build its engine bay");
    await page.getByRole("button", { name: "Open the hood", exact: true }).click();
    await expect(page.getByRole("button", { name: "Shut the hood", exact: true })).toHaveAttribute("aria-expanded", "true");
    await page.locator(".hood-shut").click();
    await expect(page.getByRole("button", { name: "Open the hood", exact: true })).toBeVisible();
  });

  test("every section break is the same, and wider than the gap between case studies", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const g = await page.evaluate(() => {
      const box = (el: Element) => el.getBoundingClientRect();
      const title = (id: string) => box(document.querySelector(`#${id} h2`)!).top;
      const last = (root: Element) => Math.max(...[...root.querySelectorAll(":scope > div > *")].map((e) => box(e).bottom));
      const hero = Math.max(...[...document.querySelectorAll(".hero-bento > *")].map((e) => box(e).bottom).filter((b) => b > 0));
      const cards = [...document.querySelectorAll("#work > div > *")];
      return {
        breaks: [title("walkthroughs") - hero, title("work") - last(document.querySelector("#walkthroughs")!), title("hardware") - last(document.querySelector("#work")!)].map(Math.round),
        cards: cards.slice(1).map((c, i) => Math.round(box(c).top - box(cards[i]).bottom)),
      };
    });
    for (const b of g.breaks) expect(Math.abs(b - g.breaks[0])).toBeLessThanOrEqual(2);
    for (const c of g.cards) expect(c).toBeLessThan(g.breaks[0]);
  });

  test("on a phone the Home Depot prototypes are screens; from tablet up they play", async ({ page }, info) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const card = page.locator("#work .group").first();
    await card.scrollIntoViewIfNeeded();
    const phone = info.project.name.startsWith("phone");
    await expect(card.locator("[inert]")).toHaveCount(phone ? 3 : 0);
    await expect(card.locator(".interactive-cue")).toHaveCount(phone ? 0 : 1);
    // The Yonas booking tool is only live (and only says so) on desktop; phones and tablets get its still
    await expect(page.locator("#work .group").nth(1).locator(".interactive-cue")).toHaveCount(info.project.name.startsWith("desktop") ? 1 : 0);
  });

  test("the Yonas card doesn't change height while it plays", async ({ page }, info) => {
    test.skip(!info.project.name.startsWith("desktop"), "desktop layout");
    await page.goto("/", { waitUntil: "networkidle" });
    const venue = page.locator("[aria-label^='Pick a venue']").first();
    await venue.evaluate((e) => e.scrollIntoView({ block: "center" }));
    const row = venue.locator("xpath=ancestor::div[contains(@class,'cutout')][1]");
    const heights = new Set<number>();
    for (let i = 0; i < 10; i++) {
      await page.waitForTimeout(500);
      heights.add(Math.round((await row.boundingBox())!.height));
    }
    expect([...heights]).toHaveLength(1);
  });

  test("on the first landing the hood opens by itself, then shuts, and stays shut when you come back", async ({ page }) => {
    // Noted the moment it happens, since it can open and shut before the page settles
    await page.addInitScript(() => {
      new MutationObserver(() => {
        if (document.querySelector('[aria-label="Shut the hood"][aria-expanded="true"]')) Object.assign(window, { hoodOpened: true });
      }).observe(document, { subtree: true, attributes: true, attributeFilter: ["aria-expanded"], childList: true });
    });
    await page.goto("/?intro=on");
    const gl = await page.evaluate(() => !!(document.createElement("canvas").getContext("webgl2") || document.createElement("canvas").getContext("webgl")));
    test.skip(!gl, "no 3D graphics on this machine; the hood can't build its engine bay");
    await expect.poll(() => page.evaluate(() => "hoodOpened" in window), { timeout: 45_000 }).toBe(true);
    await expect(page.getByRole("button", { name: "Open the hood", exact: true })).toBeVisible({ timeout: 30_000 });

    // Only the first landing: coming back from a case study leaves it shut
    await page.goto("/work/yonas-media");
    await page.goto("/?intro=on");
    await page.waitForTimeout(8000);
    expect(await page.evaluate(() => "hoodOpened" in window)).toBe(false);
  });

  test("the Leftover tasks demo keeps one layout (no flicker)", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const demo = page.locator("[role=img][aria-label^='Leftover tasks']").first();
    await demo.evaluate((e) => e.scrollIntoView({ block: "center" }));
    // Its narrow layout once flipped on and off every frame at full width
    const flips = await demo.evaluate(async (d: HTMLElement) => {
      let n = 0;
      let last = d.style.padding;
      for (let i = 0; i < 90; i++) {
        await new Promise((r) => requestAnimationFrame(r));
        if (d.style.padding !== last) { n++; last = d.style.padding; }
      }
      return n;
    });
    expect(flips).toBe(0);
  });

  test("Leftover Tasks opens, checks off, and closes", async ({ page }, info) => {
    test.skip(!info.project.name.startsWith("desktop"), "the monitor is a still picture on phones and tablets");
    await page.goto("/", { waitUntil: "networkidle" });
    const card = page.getByRole("button", { name: "Leftover tasks 3" });
    await card.scrollIntoViewIfNeeded();
    const before = await page.locator("[data-task-card]").first().boundingBox();
    await card.click();
    await expect(page.getByText("3 left to do")).toBeVisible();
    await page.getByRole("button", { name: /Mark "Contact the Fillmore East manager" done/ }).click();
    await expect(page.getByText("2 left to do")).toBeVisible();
    const after = await page.locator("[data-task-card]").first().boundingBox();
    expect(Math.round(after!.height), "same size open").toBe(Math.round(before!.height));
    await page.getByRole("button", { name: "Close the task list" }).click();
    await expect(page.getByRole("button", { name: "Leftover tasks 2" })).toBeVisible();
  });
});

test("the Yonas tour dates stack on phones and tablets, where nine columns don't fit", async ({ page }, info) => {
  await page.goto("/work/yonas-media", { waitUntil: "networkidle" });
  await page.getByText("Silverline Arena").last().scrollIntoViewIfNeeded();
  await expect(page.locator("table", { hasText: "Silverline Arena" })).toHaveCount(info.project.name.startsWith("desktop") ? 1 : 0);
});

test.describe("Home Depot case study", () => {
  test("picking a concept opens the story, and Escape closes it", async ({ page }) => {
    await page.goto("/work/homedepot", { waitUntil: "networkidle" });
    const pick = page.getByRole("button", { name: "This one helps me pick" }).nth(1);
    await pick.scrollIntoViewIfNeeded();
    await pick.click();
    const story = page.locator("dialog.years-story");
    await expect(story).toHaveAttribute("open", "");
    await expect(story).toContainText("B is what I designed");
    await page.keyboard.press("Escape");
    await expect(story).not.toHaveAttribute("open", "");
  });

  test("tapping an onboarding phone moves it on a screen", async ({ page }) => {
    await page.goto("/work/homedepot", { waitUntil: "networkidle" });
    const next = page.getByRole("button", { name: /^A\. Ultra-short, 1 of 2/ });
    await next.scrollIntoViewIfNeeded();
    await next.click();
    await expect(page.getByRole("button", { name: /^A\. Ultra-short, 2 of 2/ })).toBeVisible();
  });
});

// Every Tweak option, on every page it could touch, without breaking anything
test("every Tweak option renders without errors", async ({ page }, info) => {
  test.skip(info.project.name.startsWith("phone"), "once is enough");
  test.setTimeout(180_000);
  for (const path of ["/", "/about", "/work/homedepot", "/work/yonas-media", "/work/atqt"]) {
    const errors = watchErrors(page);
    await page.goto(path, { waitUntil: "networkidle" });
    for (const { token, options } of CHOICES) {
      for (const value of Object.values(options)) {
        await setToken(page, token, value);
        await page.waitForTimeout(60);
      }
    }
    expect(errors, path).toEqual([]);
  }
});
