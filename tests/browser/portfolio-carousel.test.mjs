// Run with Playwright Core and local Chromium against either locale:
// node tests/browser/portfolio-carousel.test.mjs [port]
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { after, before, test } from "node:test";
import sharp from "sharp";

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
  assert.equal(await work.locator(".studio-preview-tap").count(), 0);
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

test("only the display starts the ambient glow and the full laptop row keeps it active", async (t) => {
  const { page, work, selection } = await portfolio(t, { web: true });
  const stage = work.locator(".studio-laptop-stage");
  const artwork = stage.locator('[data-preview="true"]');
  const left = stage.locator('[data-direction="left"]');
  const right = stage.locator('[data-direction="right"]');
  const frame = stage.locator("iframe").first();
  await frame.waitFor();
  const hover = async (target) => {
    const box = await target.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, {
      steps: 6,
    });
  };
  const click = async (target) => {
    await hover(target);
    await page.mouse.down();
    await page.mouse.up();
  };
  await hover(left);
  assert.equal(await stage.getAttribute("data-ambient"), null);
  const fades = [];
  await page.exposeFunction("trackGlow", (state) => fades.push(state));
  await stage.locator(".studio-website-ambient").evaluate((el) => {
    for (const type of ["transitionrun", "transitioncancel"]) {
      el.addEventListener(type, (event) => {
        if (event.target === el && event.propertyName === "opacity") {
          window.trackGlow(type);
        }
      });
    }
  });
  await hover(frame);
  await work.locator("[data-ambient]").waitFor();
  const display = await frame.boundingBox();
  const arrow = await left.boundingBox();
  const gap = (display.x + arrow.x + arrow.width) / 2;
  await page.mouse.move(gap, arrow.y + arrow.height / 2, { steps: 8 });
  assert.ok(await stage.getAttribute("data-ambient"));
  await click(left);
  await selection
    .filter({ hasText: "Joseph Law" })
    .waitFor({ state: "attached" });
  // The incoming slide starts outside the display. Follow the stationary laptop.
  await hover(artwork);
  await hover(right);
  assert.ok(await stage.getAttribute("data-ambient"));
  await click(right);
  await selection
    .filter({ hasText: "Social Puppy" })
    .waitFor({ state: "attached" });
  await hover(artwork);
  await page.waitForFunction(
    () =>
      getComputedStyle(document.querySelector("#work .studio-website-ambient"))
        .opacity === "0.6",
    null,
    { timeout: 6500 },
  );
  assert.equal(
    await artwork.evaluate((el) => getComputedStyle(el, "::before").content),
    "none",
  );
  await hover(left);
  await page.waitForFunction(
    () =>
      getComputedStyle(document.querySelector(".scrollbar-lock")).opacity ===
      "0",
    null,
    { timeout: 1500 },
  );
  assert.deepEqual(fades, ["transitionrun"]);
  await page.mouse.move(10, 10);
  assert.equal(await stage.getAttribute("data-ambient"), null);
  await page.waitForFunction(
    () =>
      getComputedStyle(document.querySelector("#work .studio-website-ambient"))
        .opacity === "0",
    null,
    { timeout: 3500 },
  );
});

test("a narrow desktop window keeps the ambient glow active across the gap above the lower arrows", async (t) => {
  const { page, work } = await portfolio(t, { web: true });
  await page.setViewportSize({ width: 500, height: 800 });
  await work.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  const stage = work.locator(".studio-laptop-stage");
  await stage.locator("iframe").first().hover();
  const arrow = await stage.locator('[data-direction="left"]').boundingBox();
  const laptop = await stage.locator('[data-preview="true"]').boundingBox();
  assert.ok(arrow.y > laptop.y + laptop.height);
  await page.mouse.move(arrow.x + arrow.width / 2, arrow.y + arrow.height / 2, {
    steps: 10,
  });
  assert.ok(await stage.getAttribute("data-ambient"));
});

test("Joseph Law keeps the poster until ready and locks page scrolling without scrubbing", async (t) => {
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
  await screen.locator('[data-frame="tour"]').waitFor({ timeout: 8000 });
  await page.waitForFunction(
    () => document.querySelector("#work video").currentTime > 0,
  );
  await video.hover();
  await page.waitForFunction(
    () =>
      getComputedStyle(document.querySelector(".scrollbar-lock")).opacity ===
      "1",
    null,
    { timeout: 1500 },
  );
  const link = screen.getByRole("link", { name: /Joseph Law/ });
  assert.equal(await link.getAttribute("title"), null);
  assert.equal(await link.getAttribute("target"), "_blank");
  assert.equal(await link.locator("svg").isVisible(), true);
  assert.equal(await screen.locator(".studio-walkthrough-scroll").count(), 0);
  const y = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 500);
  await page.waitForTimeout(350);
  assert.equal(await page.evaluate(() => scrollY), y);
  assert.equal(await video.evaluate((el) => el.paused), false);
  await work.locator('[data-direction="right"]').hover();
  await page.mouse.wheel(0, 100);
  await page.waitForFunction((before) => scrollY > before, y, {
    timeout: 4000,
  });
});

async function assertPreviewVisible(screen) {
  const pixels = await sharp(await screen.screenshot())
    .resize(160, 96)
    .greyscale()
    .raw()
    .toBuffer();
  assert.ok(
    pixels.filter((value) => value > 80).length > 100,
    "Laptop display is black",
  );
}

test("Joseph Law stays visible while the browser reloads the video", async (t) => {
  const { page, work } = await portfolio(t, { web: true });
  await work.getByRole("button", { name: /Joseph Law/ }).click();
  const screen = work.locator('.studio-website-page[aria-hidden="false"]');
  const tour = screen.locator("video").first();
  await page.waitForFunction(
    () => document.querySelector("#work video")?.currentTime > 1,
  );
  await assertPreviewVisible(screen);

  const loading = Promise.withResolvers();
  await page.route("**/forthetimes-preview.mp4", async (route) => {
    await loading.promise;
    await route.continue();
  });
  try {
    const request = page.waitForRequest("**/forthetimes-preview.mp4");
    await tour.evaluate((video) => video.load());
    await request;
    await assertPreviewVisible(screen);
    await work.getByRole("button", { name: /Social Puppy/ }).click();
    await screen.locator("iframe").waitFor();
    await work.getByRole("button", { name: /Joseph Law/ }).click();
    await tour.waitFor();
    await assertPreviewVisible(screen);
  } finally {
    loading.resolve();
  }
  await page.waitForFunction(
    () => document.querySelector("#work video").currentTime > 0,
    null,
    { timeout: 8000 },
  );
  await assertPreviewVisible(screen);
});

test("Joseph Law shows the still if the Hero clip is unavailable", async (t) => {
  const { page, work } = await portfolio(t, { web: true });
  await page.route("**/forthetimes-hero.mp4", (route) => route.abort());
  await work.getByRole("button", { name: /Joseph Law/ }).click();
  const screen = work.locator(".studio-walkthrough");
  await work.locator('.studio-walkthrough[data-frame="tour"]').waitFor();
  await screen
    .locator("video")
    .first()
    .evaluate((video) => {
      video.currentTime = video.duration - 0.3;
    });
  await work
    .locator(".studio-walkthrough:not([data-frame])")
    .waitFor({ timeout: 5000 });
  await assertPreviewVisible(screen);
});

test("Joseph Law plays the return once and only loops the idle Hero", async (t) => {
  const { page, work } = await portfolio(t, { web: true });
  await work.getByRole("button", { name: /Joseph Law/ }).click();
  const screen = work.locator(".studio-walkthrough");
  const tour = screen.locator("video").first();
  const hero = screen.locator("video").last();
  await tour.hover();
  await work.locator('.studio-walkthrough[data-frame="hero"]').waitFor();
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
  const y = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, -500);
  await page.waitForTimeout(350);
  assert.equal(await page.evaluate(() => scrollY), y);
  assert.ok(await tour.evaluate((el) => el.ended));
  assert.equal(await hero.evaluate((el) => el.paused), false);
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

test("Feronex fills the laptop after activation, rotation and a return visit", async (t) => {
  const { page, work, selection } = await portfolio(t, {
    mobile: true,
    web: true,
  });
  await page.route(
    /^https:\/\/(www\.feronexsteel\.com|milanco\.ca)\//,
    (route) =>
      route.fulfill({
        contentType: "text/html",
        body: '<body style="margin:0;background:#179568">Feronex</body>',
      }),
  );
  // Responsive iframe limits must apply to the desktop canvas before scaling.
  await page.addStyleTag({
    content: "iframe { max-width: 100%; max-height: 100% }",
  });
  const frame = work.locator('iframe[title="Feronex"]');
  const checkFit = async () => {
    await frame.waitFor();
    await page.waitForFunction(
      () => {
        const el = document.querySelector('#work iframe[title="Feronex"]');
        const opening = el
          .closest(".studio-website-page")
          .getBoundingClientRect();
        const box = el.getBoundingClientRect();
        return (
          opening.width > 0 &&
          Math.abs(box.width - opening.width) < 1 &&
          box.height >= opening.height - 1 &&
          Math.abs(box.left - opening.left) < 1 &&
          Math.abs(box.top - opening.top) < 1
        );
      },
      null,
      { timeout: 3000 },
    );
    assert.deepEqual(
      await frame.evaluate((el) => [el.clientWidth, el.clientHeight]),
      [1440, 900],
    );
  };
  const next = work.locator('.studio-project-arrow[data-direction="right"]');
  await next.tap();
  await selection.filter({ hasText: "Milan" }).waitFor({ state: "attached" });
  await next.tap();
  await checkFit();
  await work.locator(".studio-preview-tap").tap();
  await checkFit();
  await work.locator('.studio-project-arrow[data-direction="left"]').tap();
  await frame.waitFor({ state: "hidden" });
  await page.setViewportSize({ width: 844, height: 390 });
  await next.tap();
  await checkFit();
  await page.setViewportSize({ width: 390, height: 844 });
  await checkFit();
});

test("the mobile tap cue lets swipes pass through until the live preview is activated", async (t) => {
  const { page, work, selection } = await portfolio(t, {
    mobile: true,
    web: true,
  });
  const screen = work.locator(".studio-website-page");
  const frame = screen.locator("iframe");
  const cue = work.locator(".studio-preview-tap");
  await frame.waitFor();
  await cue.waitFor();
  assert.equal(await screen.locator("img").count(), 0);
  assert.ok(await screen.evaluate((el) => el.inert));
  const glove = cue.locator("img");
  await glove.evaluate((el) => el.decode());
  assert.equal(
    await glove.evaluate((el) => getComputedStyle(el).animationName),
    "studio-tap-press",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(Math.round((await glove.boundingBox()).width), 56);
  assert.equal(
    await glove.evaluate((el) => getComputedStyle(el).animationName),
    "none",
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const before = await page.evaluate(() => scrollY);
  const chosen = await selection.textContent();
  await swipeUp(page, cue);
  await page.waitForTimeout(9000);
  assert.equal(await selection.textContent(), chosen);
  assert.ok((await page.evaluate(() => scrollY)) > before);
  await work.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await cue.tap();
  await page.waitForFunction(
    () =>
      getComputedStyle(document.querySelector(".studio-preview-tap"))
        .opacity === "0",
  );
  assert.equal(await screen.evaluate((el) => el.inert), false);
  const activatedY = await page.evaluate(() => scrollY);
  await swipeUp(page, frame);
  await page.waitForTimeout(350);
  assert.equal(await page.evaluate(() => scrollY), activatedY);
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
