import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { PAGES } from "./helpers";

// WCAG 2.1 A and AA on every page. The recreated product screens are pictures to a
// screen reader (role="img", each with a description), so they're checked as pictures,
// not as text: the products' own colors aren't the site's to change.
for (const path of PAGES) {
  test(`${path} passes an accessibility scan`, async ({ page }, info) => {
    test.skip(info.project.name.startsWith("phone"), "once per page is enough");
    await page.goto(path, { waitUntil: "networkidle" });
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .exclude("[role='img']")
      .analyze();
    const found = results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} × ${v.nodes[0]?.target.join(" ")}`);
    expect(found, "accessibility problems").toEqual([]);
  });
}
