import { defineConfig, devices } from "@playwright/test";

// The site's regression tests. `npm test` builds nothing: run `npm run build` first,
// or let CI do both. Locally, CHROME_PATH points at an installed Chrome when
// Playwright's own browser isn't downloaded.
// Software 3D, so the hood's engine bay can build on machines with no graphics card
const gl = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
const chrome = { launchOptions: { args: gl, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) } };

export default defineConfig({
  testDir: "tests",
  // GitHub's machines draw the 3D engine bay in software. Two pages doing that at once starve
  // each other until ordinary clicks time out, so there it's one at a time, with more patience.
  timeout: process.env.CI ? 120_000 : 45_000,
  expect: { timeout: process.env.CI ? 20_000 : 5_000 },
  workers: process.env.CI ? 1 : undefined,
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL: "http://localhost:3100",
    trace: "retain-on-failure",
  },
  // Visual baselines are made with one browser on one machine; they only compare
  // fairly there, so they run on request (npm run test:visual), not in CI
  grepInvert: process.env.VISUAL ? undefined : /@visual/,
  grep: process.env.VISUAL ? /@visual/ : undefined,
  snapshotPathTemplate: "tests/screenshots/{arg}{ext}",
  // Chrome on desktop and an Android phone, plus Safari's engine (WebKit) on desktop,
  // an iPhone and an iPad. Names that start with "phone" get the phone layout checks.
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, ...chrome } },
    { name: "phone", use: { ...devices["Pixel 7"], ...chrome } },
    { name: "desktop-safari", use: { ...devices["Desktop Safari"], viewport: { width: 1440, height: 900 } } },
    { name: "phone-safari", use: { ...devices["iPhone 15"] } },
    { name: "tablet-safari", use: { ...devices["iPad Pro 11"] } },
  ],
  webServer: {
    command: "npx next start -p 3100",
    url: "http://localhost:3100",
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
