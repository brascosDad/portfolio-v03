import { expect, test } from "@playwright/test";
import sharp from "sharp";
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
      for (const [shown, real] of pairs) expect(real?.split(" out of ")[0]).toBe(shown); // "4 out of 5" is read out, 4 is what counts up
    }).toPass({ timeout: 40_000 });
  });

  test("the hood opens and shuts", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const gl = await page.evaluate(() => !!(document.createElement("canvas").getContext("webgl2") || document.createElement("canvas").getContext("webgl")));
    test.skip(!gl, "no 3D graphics on this machine; the hood can't build its engine bay");
    await page.getByRole("button", { name: "Open the hood", exact: true }).click();
    await expect(page.getByRole("button", { name: "Shut the hood", exact: true })).toHaveAttribute("aria-expanded", "true");
    // The white sheet hinges at the navigation and laps over the gray one, whose hinge is
    // clear of it. (On phones both once hinged on nearly the same line.)
    const sheets = await page.evaluate(() => {
      const white = document.querySelector<HTMLElement>(".hood-white")!;
      const hero = document.querySelector<HTMLElement>(".hero")!;
      const gray = document.querySelector<HTMLElement>(".hero-design")!;
      const lap = parseFloat(hero.style.getPropertyValue("--hood-lap"));
      return { lap, hinge: parseFloat(gray.style.transformOrigin.split(" ")[1]), apart: gray.offsetTop + (gray.offsetParent === hero ? 0 : (gray.offsetParent as HTMLElement).offsetTop) - lap - parseFloat(white.style.top) };
    });
    expect(sheets.lap).toBeGreaterThanOrEqual(4);
    expect(sheets.hinge).toBe(-sheets.lap);
    expect(sheets.apart).toBeGreaterThanOrEqual(12);
    // The way out is always in the middle, and at the bottom of the window except on a phone
    const out = await page.locator(".hood-shut").evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { off: Math.abs(r.x + r.width / 2 - document.documentElement.clientWidth / 2), below: innerHeight - r.bottom };
    });
    expect(out.off).toBeLessThanOrEqual(1);
    if ((page.viewportSize()?.width ?? 0) >= 768) {
      expect(out.below).toBeGreaterThanOrEqual(23);
      expect(out.below).toBeLessThan((page.viewportSize()?.height ?? 0) / 4); // a tall iPad's bay ends higher up
    }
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
        underHandle: Math.round(title("walkthroughs") - box(document.querySelector(".hood-pull")!).bottom),
        cards: cards.slice(1).map((c, i) => Math.round(box(c).top - box(cards[i]).bottom)),
      };
    });
    const [first, second, third] = g.breaks;
    expect(Math.abs(second - third)).toBeLessThanOrEqual(2);
    // Under the hero it's the same too, except on a tall screen, where the hood's handle hangs
    // lower: then it's only as big as it takes to clear the handle
    expect(first).toBeGreaterThanOrEqual(second - 2);
    if (first > second + 2) expect(g.underHandle).toBeLessThan(60);
    expect(Math.abs(second - (page.viewportSize()!.width < 768 ? 160 : 200))).toBeLessThanOrEqual(2);
    for (const c of g.cards) expect(c * 2).toBeLessThanOrEqual(second + 4);
  });

  test("on a phone the page ends on Let's work together, by itself in the middle of the screen", async ({ page }, info) => {
    test.skip(info.project.name !== "phone", "phone layout");
    await page.goto("/", { waitUntil: "networkidle" });
    // Pictures on the way down can still be loading, so keep heading for the end until it's still
    await expect(async () => {
      await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
      await page.waitForTimeout(600);
      const at = await page.evaluate(() => {
        const ask = document.querySelector(".footer-ask")!.getBoundingClientRect();
        const last = document.querySelector("#hardware")!.getBoundingClientRect();
        return { middle: (ask.top + ask.bottom) / 2 / innerHeight, before: last.bottom };
      });
      expect(Math.abs(at.middle - 0.5)).toBeLessThan(0.06);
      expect(at.before).toBeLessThanOrEqual(44); // under the navigation, out of sight
    }).toPass({ timeout: 20_000 });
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

test("the hero never gets shorter than its words, however short the window", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "once is enough");
  for (const [width, height] of [[1440, 800], [1366, 650], [1024, 720], [1024, 600], [1440, 400], [844, 390]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/", { waitUntil: "load" });
    await page.waitForTimeout(1200);
    const room = await page.evaluate(() => {
      const box = document.querySelector(".hero-design")!.getBoundingClientRect();
      const words = [...document.querySelector(".hero-greeting")!.children].map((c) => c.getBoundingClientRect()).filter((r) => r.height);
      return { above: words[0].top - box.top, below: box.bottom - words.at(-1)!.bottom, header: box.top - document.querySelector("nav")!.getBoundingClientRect().bottom };
    });
    expect(Math.min(room.above, room.below), `${width}×${height}`).toBeGreaterThan(20);
    expect(room.header, `clear of the header at ${width}×${height}`).toBeGreaterThan(0);
  }
});

test("every case study's title is short, and readable over its picture", async ({ page }, info) => {
  test.setTimeout(90_000);
  const luminance = (c: number[]) => {
    const [r, g, b] = c.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  for (const width of info.project.name.startsWith("phone") ? [320, 393] : [768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const slug of ["homedepot", "yonas-media", "akqaqt", "cdlxqt", "atqt"]) {
      await page.goto(`/work/${slug}`, { waitUntil: "load" });
      const at = await page.evaluate(async () => {
        await document.querySelector<HTMLImageElement>(".case-title-picture")!.decode();
        const words = document.querySelector<HTMLElement>(".case-title-words")!;
        const lines: { text: string; big: boolean; x: number; y: number; w: number; h: number }[] = [];
        const walk = document.createTreeWalker(words, NodeFilter.SHOW_TEXT);
        for (let n = walk.nextNode(); n; n = walk.nextNode()) {
          const el = n.parentElement!;
          if (!n.textContent!.trim() || !el.offsetParent || el.closest(".sr-only")) continue;
          const range = document.createRange();
          range.selectNodeContents(n);
          for (const r of range.getClientRects()) if (r.width > 3) lines.push({ text: n.textContent!, big: parseFloat(getComputedStyle(el).fontSize) >= 24, x: r.x, y: r.y, w: r.width, h: r.height });
        }
        words.style.visibility = "hidden"; // what's left is what the words sit on
        const box = document.querySelector(".case-title")!.getBoundingClientRect();
        return { lines, top: box.top - document.querySelector("nav")!.getBoundingClientRect().bottom, height: box.height, sideways: document.documentElement.scrollWidth - innerWidth };
      });
      expect(Math.abs(at.top), `${slug} meets the navigation at ${width}`).toBeLessThanOrEqual(8);
      expect(at.height, `${slug} is short at ${width}`).toBeLessThan(width < 768 ? 300 : 460);
      expect(at.sideways, slug).toBeLessThanOrEqual(0);
      const { data, info: shot } = await sharp(await page.screenshot({ scale: "css" })).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      for (const l of at.lines) {
        const behind: number[] = [];
        for (let y = Math.floor(l.y); y < l.y + l.h; y++)
          for (let x = Math.floor(l.x); x < Math.min(shot.width, l.x + l.w); x++) behind.push(luminance([...data.subarray((y * shot.width + x) * 3, (y * shot.width + x) * 3 + 3)]));
        behind.sort((a, b) => a - b);
        // The brightest spot behind the line, ignoring the odd speck. Small text is 90% white.
        const contrast = ((l.big ? 1 : 0.8) + 0.05) / (behind[Math.floor(behind.length * 0.99)] + 0.05);
        expect(contrast, `"${l.text}" on ${slug} at ${width}`).toBeGreaterThanOrEqual(l.big ? 3 : 4.5);
      }
    }
  }
});

test("the hood's handle stays clear of the next section, and the coffee clear of the words", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "once is enough");
  for (const [width, height] of [[768, 1024], [820, 1180], [1024, 768], [1024, 1366], [1440, 900], [1520, 1245], [2560, 1440]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/", { waitUntil: "load" });
    await page.waitForTimeout(1200);
    const gap = await page.evaluate(() => {
      const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      const next = [...document.querySelectorAll("h2, p, span")].find((e) => /^walkthroughs$/i.test(e.textContent!.trim()))!;
      return { below: next.getBoundingClientRect().top - box(".hood-pull").bottom, beside: box(".hero-greeting h1").left - box(".hero-cafe").right };
    });
    expect(gap.below, `handle at ${width}×${height}`).toBeGreaterThan(20);
    expect(gap.beside, `coffee at ${width}×${height}`).toBeGreaterThan(0);
  }
});

test("the photo sits in the middle of its cutout, however tall the window", async ({ page }, info) => {
  test.skip(!info.project.name.startsWith("desktop"), "the photo is under the words on a phone");
  for (const [width, height] of [[1280, 720], [1440, 900], [1520, 1245], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/", { waitUntil: "load" });
    // It climbs into place first, slowly on a slow machine, so ask until it has settled
    await expect.poll(() => page.evaluate(() => {
      const box = document.querySelector(".hero-design")!.getBoundingClientRect();
      const me = document.querySelector(".hero-cafe")!.getBoundingClientRect();
      return Math.abs(me.top - box.top - (box.bottom - me.bottom));
    }), { message: `${width}×${height}`, timeout: 20_000 }).toBeLessThanOrEqual(4);
  }
});

test("with the hood open, the navigation works and the keyboard finds its way back", async ({ page }, info) => {
  test.skip(!info.project.name.startsWith("desktop"), "one size is enough for this");
  test.setTimeout(120_000);
  const handle = page.getByRole("button", { name: "Open the hood", exact: true });
  await page.goto("/?intro=off", { waitUntil: "networkidle" });
  await handle.click();
  const open = page.locator(".hood-stage.open");
  await expect(open).toBeAttached({ timeout: 40_000 });
  await expect(page.locator(".hood-shut")).toHaveCSS("opacity", "1");
  await page.keyboard.press("Escape");
  await expect(handle).toBeFocused({ timeout: 20_000 });
  await handle.click();
  await expect(open).toBeAttached({ timeout: 40_000 });
  await expect(page.locator(".hood-shut")).toHaveCSS("opacity", "1");
  const about = (await page.locator('nav a[href="/about"]').boundingBox())!;
  await page.mouse.click(about.x + about.width / 2, about.y + about.height / 2);
  await expect(page).toHaveURL(/about$/);
});

test("a picture opened full size keeps the keyboard inside and gives it back", async ({ page }) => {
  await page.goto("/work/cdlxqt");
  const picture = page.getByRole("button", { name: /Impact \/ effort/ });
  await picture.focus();
  await page.keyboard.press("Enter");
  const viewer = page.getByRole("dialog");
  await expect(viewer).toBeVisible();
  await expect(viewer.getByRole("button", { name: "Close" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
  await expect(picture).toBeFocused();
  // Clicking the dark around it closes it too, and the page scrolls again
  await picture.click();
  await expect(viewer).toBeVisible();
  await page.mouse.click(5, 300);
  await expect(viewer).toHaveCount(0);
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
});

test("a broken link gets a page with a way back", async ({ page }) => {
  await page.goto("/no-such-page");
  await expect(page.getByRole("heading", { name: "Nothing under this hood." })).toBeVisible();
  await page.getByRole("link", { name: "See my work" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("the hand that holds the espresso shows the whole cup", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "once is enough");
  await page.goto("/");
  // If the picture is cut off, the cup runs hard into its right edge
  const edge = await page.evaluate(async () => {
    const img = new Image();
    img.src = "/hero/desk/r-fore-cup.webp";
    await img.decode();
    const c = document.createElement("canvas");
    [c.width, c.height] = [img.width, img.height];
    const x = c.getContext("2d")!;
    x.drawImage(img, 0, 0);
    const d = x.getImageData(img.width - 1, 0, 1, img.height).data;
    return d.filter((v, i) => i % 4 === 3 && v > 128).length;
  });
  expect(edge).toBe(0);
});

test("the Yonas booking tool works in a narrower window with a mouse, and says how to get it back below that", async ({ page }, info) => {
  const mouse = info.project.name.startsWith("desktop"); // desktop Safari and Firefox too
  for (const [width, live] of [[1024, true], [950, mouse], [860, mouse], [800, false]] as const) {
    await page.setViewportSize({ width, height: 860 });
    await page.goto("/work/yonas-media");
    const say = live ? "Live prototype." : mouse ? "Widen the window to click around." : "Open this on a computer to click around.";
    await expect(page.getByText(say), `${width}px`).toBeVisible();
  }
});

test("the Yonas roster clears and comes back in one click", async ({ page }, info) => {
  test.skip(!info.project.name.startsWith("desktop"), "the prototype is a still picture on phones");
  await page.goto("/work/yonas-media");
  const gigs = page.getByRole("group", { name: "Bookings", exact: true });
  await expect(gigs).toBeVisible();
  await page.getByRole("button", { name: "Deselect all" }).click();
  await expect(page.getByText("No artists selected")).toBeVisible();
  await page.getByRole("button", { name: "Lila", exact: false }).first().click();
  await expect(gigs).toBeVisible();
  await page.getByRole("button", { name: "Deselect all" }).click();
  await page.getByRole("button", { name: "Select all", exact: true }).click();
  await expect(gigs).toBeVisible();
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

test("a shared case study link shows the case study, not the home page", async ({ page }) => {
  await page.goto("/work/akqaqt");
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", /\/work\/akqaqt$/);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /^AKQA/);
  const picture = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect((await page.request.get(new URL(picture!).pathname)).ok()).toBe(true);
});

test("the menu still fits when a visitor enlarges their text", async ({ page }) => {
  await page.goto("/about");
  await page.evaluate(() => { document.documentElement.style.fontSize = "150%"; });
  const width = page.viewportSize()!.width;
  for (const link of await page.locator("nav a").all()) {
    const box = (await link.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
  }
});
