// Run with Playwright Core and local Chromium against the English home page:
// node tests/browser/water-preparation.test.mjs [port]
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { after, before, test } from "node:test";

const { chromium } = createRequire(import.meta.url)("playwright-core");
const origin = "http://127.0.0.1:" + Number(process.argv[2] ?? 3101);
const hero = "#top .studio-hero-background";
const water = hero + " [data-water-webgl]";
let browser;
before(async () => {
  browser = await chromium.launch();
});
after(async () => browser?.close());

async function home(t, reducedMotion = "no-preference") {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    hasTouch: true,
    isMobile: true,
    reducedMotion,
  });
  t.after(() => page.close());
  await page.route("**/*", (route) =>
    new URL(route.request().url()).origin === origin
      ? route.continue()
      : route.abort(),
  );
  await page.goto(origin);
  await page
    .locator(hero + " .water-cut-left[style]")
    .waitFor({ state: "attached" });
  return page;
}

async function prepared(page) {
  await page.waitForFunction((selector) => {
    const canvas = document.querySelector(selector);
    if (!canvas) return false;
    const rect = canvas.parentElement.getBoundingClientRect();
    return (
      canvas.width === Math.ceil(rect.width * devicePixelRatio) &&
      canvas.height === Math.ceil(rect.height * devicePixelRatio)
    );
  }, water);
}

test("touch hero prepares at full resolution and stays hidden until a tap", async (t) => {
  const page = await home(t);
  const canvas = page.locator(water);
  await prepared(page);
  assert.equal(await canvas.getAttribute("data-water-state"), "idle");
  assert.equal(await canvas.isVisible(), false);
  assert.equal(
    await page.locator(".studio-footer-background canvas").count(),
    0,
  );
  const menu = page.getByRole("button", { name: "Menu", exact: true });
  await menu.tap();
  await canvas.waitFor();
  assert.equal(await menu.getAttribute("aria-expanded"), "true");
  await menu.tap();
  assert.equal(await menu.getAttribute("aria-expanded"), "false");
  await canvas.waitFor({ state: "hidden" });
  await page.setViewportSize({ width: 430, height: 900 });
  await prepared(page);
  await page.touchscreen.tap(28, 105);
  await canvas.waitFor();
  assert.equal(await canvas.count(), 1);
});

test("reduced motion skips warmup and the first tap after re-enabling still works", async (t) => {
  const page = await home(t, "reduce");
  await page.touchscreen.tap(28, 105);
  assert.equal(await page.locator(water).count(), 0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.touchscreen.tap(28, 105);
  await page.locator(water).waitFor();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator(water).waitFor({ state: "hidden" });
});
