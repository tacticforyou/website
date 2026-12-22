// Run with Playwright Core and local Chromium against either locale:
// node tests/browser/portfolio-carousel.test.mjs [port]
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { after, before, test } from "node:test";

const { chromium } = createRequire(import.meta.url)("playwright-core");
const origin = "http://localhost:" + Number(process.argv[2] ?? 3100);
let browser;
before(async () => {
  browser = await chromium.launch();
});
after(async () => browser?.close());

async function portfolio(t, { mobile = false, web = false, loading } = {}) {
  const page = await browser.newPage({
    viewport: mobile
      ? { width: 390, height: 844 }
      : { width: 1440, height: 900 },
    isMobile: mobile,
    hasTouch: mobile,
  });
  t.after(() => page.close());
  if (web) {
    await page.route("https://social-puppy.com/**", async (route) => {
      await loading;
      await route.fulfill({
        contentType: "text/html",
        body: '<main style="height:3000px">Scrollable preview</main>',
      });
    });
  }
  await page.goto(origin + (web ? "/services/web" : "/"), {
    waitUntil: "domcontentloaded",
  });
  await page
    .locator("html[data-overlay-scroll]")
    .waitFor({ state: "attached" });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const work = page.locator("#work");
  await work.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  return { page, work, selection: work.locator("output") };
}

test("the loading screenshot contains wheel scrolling and only pulses until load", async (t) => {
  const { promise, resolve } = Promise.withResolvers();
  const { page, work } = await portfolio(t, { web: true, loading: promise });
  const poster = work.locator(".studio-website-page img");
  await poster.hover();
  const animation = () =>
    poster.evaluate((el) => getComputedStyle(el).animationName);
  assert.equal(await animation(), "studio-preview-pulse");
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await animation(), "none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const y = await page.evaluate(() => scrollY);
  assert.ok(y > 0);
  for (const delta of [-500, 500]) {
    await page.mouse.wheel(0, delta);
    await page.waitForTimeout(350);
    assert.equal(await page.evaluate(() => scrollY), y);
  }
  resolve();
  await work.locator("iframe").waitFor();
  assert.equal(await poster.count(), 0);
});

test("Joseph Law shows the poster until ready and scrubs without scrolling the page", async (t) => {
  const { page, work } = await portfolio(t, { web: true });
  const loading = Promise.withResolvers();
  await page.route("**/forthetimes-preview.mp4", async (route) => {
    await loading.promise;
    await route.continue();
  });
  await work.getByRole("button", { name: /Joseph Law/ }).click();
  const screen = work.locator('.studio-website-page[aria-hidden="false"]');
  const video = screen.locator("video").first();
  await video.waitFor();
  assert.equal(await screen.locator("img").isVisible(), true);
  loading.resolve();
  await screen.locator("img").waitFor({ state: "detached", timeout: 8000 });
  await page.waitForFunction(
    () => document.querySelector("#work video").currentTime > 0,
  );
  await video.hover();
  const y = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 720);
  await page.waitForFunction(() => {
    const video = document.querySelector("#work video");
    return video.paused && video.currentTime >= 4;
  });
  const time = await video.evaluate((el) => el.currentTime);
  const thumb = screen.locator(".studio-walkthrough-scroll > span");
  const top = await thumb.evaluate((el) => parseFloat(el.style.top));
  assert.ok(top > 0 && top < 100);
  assert.ok(await thumb.evaluate((el) => el.hasAttribute("data-scrolling")));
  await page.mouse.wheel(0, -360);
  await page.waitForFunction(
    (time) => document.querySelector("#work video").currentTime < time,
    time,
  );
  assert.equal(await page.evaluate(() => scrollY), y);
  assert.ok((await thumb.evaluate((el) => parseFloat(el.style.top))) < top);
  await screen.locator("[data-scrolling]").waitFor({ state: "detached" });
  await work.locator("#work-title").hover();
  await page.waitForFunction(
    () => !document.querySelector("#work video").paused,
  );
});

test("Joseph Law plays the return once and only loops the idle Hero", async (t) => {
  const { page, work } = await portfolio(t, { web: true });
  await work.getByRole("button", { name: /Joseph Law/ }).click();
  const screen = work.locator(".studio-walkthrough");
  const tour = screen.locator("video").first();
  const hero = screen.locator("video").last();
  await tour.hover();
  await page.mouse.wheel(0, 4800);
  await page.waitForFunction(() => {
    const tour = document.querySelector("#work video");
    return tour.paused && tour.currentTime > tour.duration - 0.1;
  });
  await page.mouse.wheel(0, 180);
  await screen.locator("[data-scrolling]").waitFor({ state: "detached" });
  assert.ok(
    await tour.evaluate(
      (el) => el.paused && el.currentTime > el.duration - 0.1,
    ),
  );
  await work.locator("#work-title").hover();
  await work.locator(".studio-walkthrough[data-hero]").waitFor();
  assert.ok(await hero.evaluate((el) => el.currentTime < 1.25));
  await page.waitForFunction(
    () => document.querySelector("#work video + video").currentTime > 5,
    null,
    { timeout: 10000 },
  );
  await page.waitForFunction(
    () => document.querySelector("#work video + video").currentTime < 2,
    null,
    { timeout: 5000 },
  );
  assert.ok(
    await hero.evaluate((el) => el.currentTime >= 1.25 && el.currentTime < 2),
  );
  assert.ok(await tour.evaluate((el) => el.ended));
  await hero.hover();
  await page.mouse.wheel(0, 360);
  await page.waitForFunction(() => {
    const tour = document.querySelector("#work video");
    return tour.paused && tour.currentTime > 0 && tour.currentTime < 3;
  });
  assert.equal(await screen.getAttribute("data-hero"), null);
  assert.ok(await hero.evaluate((el) => el.paused));
});

async function swipeUp(page, target) {
  const client = await page.context().newCDPSession(page);
  const { x, y, width, height } = await target.boundingBox();
  for (let step = 0; step <= 8; step++) {
    await client.send("Input.dispatchTouchEvent", {
      type: step === 0 ? "touchStart" : "touchMove",
      touchPoints: [{ x: x + width / 2, y: y + height * (0.8 - step * 0.07) }],
    });
  }
  await client.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await client.detach();
}

test("touch stops autoplay and a tap activates the preview", async (t) => {
  const { page, work, selection } = await portfolio(t, {
    mobile: true,
    web: true,
  });
  const screen = work.locator(".studio-website-page");
  const poster = screen.locator('img[data-loading="false"]');
  await poster.waitFor();
  assert.equal(
    await poster.evaluate((el) => getComputedStyle(el).animationName),
    "none",
  );
  const before = await page.evaluate(() => scrollY);
  const chosen = await selection.textContent();
  await swipeUp(page, poster);
  const frame = screen.locator("iframe");
  await page.waitForTimeout(9000);
  assert.equal(await selection.textContent(), chosen);
  assert.equal(await page.evaluate(() => scrollY), before);
  assert.equal(await frame.isVisible(), false);
  await screen.locator("button").tap();
  await frame.waitFor();
  await swipeUp(page, frame);
  await page.waitForTimeout(350);
  assert.equal(await page.evaluate(() => scrollY), before);
  assert.ok(
    await frame
      .contentFrame()
      .locator("main")
      .evaluate(() => scrollY > 0),
  );
});

test("a mobile selection stays put after focus leaves the carousel", async (t) => {
  const { page, work, selection } = await portfolio(t, { mobile: true });
  const initial = await selection.textContent();
  await work.locator('.studio-project-arrow[data-direction="right"]').tap();
  await selection
    .filter({ hasNotText: initial })
    .waitFor({ state: "attached" });
  const chosen = await selection.textContent();
  await work.locator("#work-title").tap();
  await page.waitForTimeout(9000);
  assert.equal(await selection.textContent(), chosen);
});

test("autoplay advances untouched artwork and stops on desktop hover", async (t) => {
  const { page, work, selection } = await portfolio(t);
  const initial = await selection.textContent();
  await selection
    .filter({ hasNotText: initial })
    .waitFor({ state: "attached", timeout: 15000 });
  await work.locator("#work-title").hover();
  const chosen = await selection.textContent();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(9000);
  assert.equal(await selection.textContent(), chosen);
});
