import type { Page } from "@playwright/test";

export const PAGES = ["/", "/about", "/system", "/work/homedepot", "/work/yonas-media", "/work/akqaqt", "/work/cdlxqt", "/work/atqt"];

// Noise that isn't the site's fault: analytics and the Loom posters can't always be
// reached (and never from a test machine without network).
const IGNORED = [/googletagmanager|google-analytics|accounts\\.google|gtag/i, /walkthrough-poster/, /Failed to load resource/i, /net::ERR_/i];

// Collects errors the page itself throws or logs, for checking at the end of a test
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error" && !IGNORED.some((r) => r.test(m.text()))) errors.push(m.text());
  });
  return errors;
}

// Scrolls the whole page so everything that waits to be seen gets seen
export async function scrollThrough(page: Page) {
  const height = await page.evaluate(() => document.body.scrollHeight);
  const step = await page.evaluate(() => innerHeight * 0.7);
  for (let y = 0; y < height; y += step) {
    await page.evaluate((top) => scrollTo(0, top), y);
    await page.waitForTimeout(80);
  }
  await page.evaluate(() => scrollTo(0, 0));
}

// Sets a Tweak token the way the panel does
export async function setToken(page: Page, token: string, value: string) {
  await page.evaluate(([t, v]) => {
    document.documentElement.style.setProperty(t, v);
    dispatchEvent(new Event("tokens:changed"));
  }, [token, value]);
}
