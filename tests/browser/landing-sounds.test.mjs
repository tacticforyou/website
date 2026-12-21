// Run with Playwright Core and local Chromium against either locale:
// node tests/browser/landing-sounds.test.mjs [port]
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { after, before, test } from "node:test";

const { chromium } = createRequire(import.meta.url)("playwright-core");
const origin = "http://localhost:" + Number(process.argv[2] ?? 3101);
const scrollSound = origin + "/audio/landing/wind-click-long.wav";
const projectSound = origin + "/audio/landing/wind-click.wav";

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(async () => browser?.close());

async function home(t, mobile = false) {
  const page = await browser.newPage({
    viewport: mobile
      ? { width: 390, height: 844 }
      : { width: 1440, height: 900 },
    isMobile: mobile,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  t.after(() => page.close());
  const requests = new Set();
  page.on("request", (request) => requests.add(request.url()));
  await page.goto(origin);
  await page
    .locator("html[data-overlay-scroll]")
    .waitFor({ state: "attached" });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  assert.equal(requests.has(scrollSound), false);
  return { page, requests };
}

for (const action of ["hover", "focus", "tap"]) {
  test(`quick access prepares the scroll sound on ${action}`, async (t) => {
    const { page, requests } = await home(t);
    await page.locator('header a[href="#contact"]').hover();
    assert.equal(requests.has(scrollSound), false);
    const download = page.waitForRequest(scrollSound);
    const toggle = page.locator(".studio-quick-access-toggle");
    await toggle[action]();
    await download;
    if (action === "focus") await toggle.press("Enter");
    const link = page.locator(".studio-quick-access-consultation");
    if (action === "focus") await link.press("Enter");
    else if (action === "tap") await link.tap();
    else await link.click();
    await page.waitForURL(origin + "/#contact");
  });
}

test("mobile prepares project and footer sounds separately on approach", async (t) => {
  const { page, requests } = await home(t, true);
  const project = page.waitForRequest(projectSound);
  await page
    .locator('[data-click-sound="project"]')
    .first()
    .scrollIntoViewIfNeeded();
  await project;
  assert.equal(requests.has(scrollSound), false);
  const download = page.waitForRequest(scrollSound);
  const top = page.locator("a.studio-back-to-top");
  await top.scrollIntoViewIfNeeded();
  await download;
  await top.tap();
  await page.waitForURL(origin + "/#top");
});
