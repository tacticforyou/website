// Run with Playwright Core and local Chromium against either locale:
// node tests/browser/overlay-scrollbar.test.mjs [port]
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { after, before, test } from "node:test";

const { chromium } = createRequire(import.meta.url)("playwright-core");
const origin = "http://localhost:" + Number(process.argv[2] ?? 3100);
const rail = "body > .overlay-scrollbar";
let browser;
before(async () => {
  browser = await chromium.launch();
});
after(async () => browser?.close());

async function contentPage(t, reducedMotion = "no-preference", width = 1625) {
  const page = await browser.newPage({
    viewport: { width, height: 901 },
    reducedMotion,
  });
  t.after(() => page.close());
  await page.goto(origin + "/services/content", {
    waitUntil: "domcontentloaded",
  });
  await page
    .locator("html[data-overlay-scroll]")
    .waitFor({ state: "attached" });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const arrow = page.locator(
    '.studio-content-post button[data-direction="right"]',
  );
  await arrow.evaluate((el) =>
    el.scrollIntoView({ behavior: "instant", block: "center" }),
  );
  const box = await arrow.boundingBox();
  return { page, arrow, right: box.x + box.width, y: box.y + box.height / 2 };
}

async function openGrip(page, y) {
  await page.mouse.move(page.viewportSize().width - 2, y);
  await page.locator(rail + "[data-near]").waitFor({ timeout: 3000 });
}

test("the grip retracts before covering the content arrow and the click reaches it", async (t) => {
  const { page, arrow, right, y } = await contentPage(t);
  const output = page.locator(".studio-content-post output");
  const initial = await output.textContent();
  await openGrip(page, y);
  const grip = page.locator(rail + " .scrollbar-handle");
  await page.waitForFunction(
    (el) => el.offsetWidth > 60,
    await grip.elementHandle(),
  );
  await page.mouse.move(right + 14, y);
  await page.locator(rail + "[data-returning]:not([data-near])").waitFor();
  await page.mouse.move(right - 25, y);
  assert.ok(await arrow.evaluate((el) => el.matches(":hover")));
  await page.mouse.click(right - 25, y);
  await output.filter({ hasNotText: initial }).waitFor({ state: "attached" });
});

test("scrolling an arrow under a stationary grip returns it to the rail", async (t) => {
  const { page, right, y } = await contentPage(t, "reduce");
  await openGrip(page, y - 180);
  await page.mouse.move(right - 20, y - 180);
  await page.waitForFunction((selector) => {
    const grip = document.querySelector(selector).getBoundingClientRect();
    return grip.width > 40 && grip.right < innerWidth - 80;
  }, rail + " .scrollbar-handle");
  await page.mouse.wheel(0, 180);
  await page
    .locator(rail + "[data-near]")
    .waitFor({ state: "detached", timeout: 3000 });
});

test("an arrow beside the collapsed indicator leaves the rest of the edge usable", async (t) => {
  const { page, arrow, y } = await contentPage(t, "reduce", 1200);
  const handle = page.locator(rail + " .scrollbar-handle");
  const box = await handle.boundingBox();
  await page.evaluate(
    (delta) => {
      window.scrollBy({ top: delta, behavior: "instant" });
    },
    y - box.y - box.height / 2,
  );
  await page.waitForFunction(
    (button) => {
      const thumb = document
        .querySelector("body > .overlay-scrollbar")
        .getBoundingClientRect();
      const control = button.getBoundingClientRect();
      const center = thumb.top + thumb.height / 2;
      return center > control.top && center < control.bottom;
    },
    await arrow.elementHandle(),
  );
  await openGrip(page, 130);
  await page.waitForFunction(
    (el) => {
      const rect = el.getBoundingClientRect();
      return rect.width > 40 && rect.top < 130 && rect.bottom > 130;
    },
    await handle.elementHandle(),
    { timeout: 3000 },
  );
});

test("an active drag keeps capture until released over Quick Access", async (t) => {
  const { page, y } = await contentPage(t, "reduce");
  const toggle = page.locator(".studio-quick-access-toggle");
  const box = await toggle.boundingBox();
  const x = box.x + box.width / 2;
  const bottom = box.y + box.height / 2;
  await openGrip(page, y);
  await page.mouse.down();
  await page.mouse.move(x, bottom);
  assert.equal(await page.locator(rail + "[data-dragging]").count(), 1);
  await page.mouse.up();
  assert.equal(
    await page
      .locator(rail + "[data-near], " + rail + "[data-dragging]")
      .count(),
    0,
  );
  await page.mouse.click(x, bottom);
  assert.equal(await toggle.getAttribute("aria-expanded"), "true");
});
