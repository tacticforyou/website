import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { setImmediate } from "node:timers/promises";
import test from "node:test";
import vm from "node:vm";

const script = await readFile(
  new URL("../public/consultation-bootstrap.js", import.meta.url),
  "utf8",
);
const entry = "https://tacticstudio.ir/?platform=telegram&launch=profile";

async function open(url, locale, initData = "signed-test-data", options = {}) {
  const location = new URL(url);
  const platform = location.searchParams.get("platform") || "telegram";
  location.hash = new URLSearchParams({
    tgWebAppData: options.fragment ?? initData,
    tgWebAppPlatform: "android",
    tgWebAppVersion: "9.0",
    tgWebAppThemeParams: "{}",
  }).toString();
  let destination;
  const bodies = [];
  const notices = [];
  const webApp = options.webApp ?? {
    initData,
    platform: "android",
    version: "9.0",
    isFullscreen: false,
    ready() {},
    onEvent() {},
  };
  location.replace = (href) => {
    destination = new URL(href);
  };
  vm.runInNewContext(script, {
    location,
    history: {
      replaceState: (_state, _title, href) => {
        location.href = href;
      },
    },
    URL,
    URLSearchParams,
    setTimeout,
    clearTimeout,
    window: {
      [platform === "bale" ? "Bale" : "Telegram"]: options.offlineSDK
        ? undefined
        : { WebApp: webApp },
    },
    document: {
      documentElement: {
        lang: "en",
        toggleAttribute(name, enabled) {
          if (enabled) options.attributes?.add(name);
          else options.attributes?.delete(name);
        },
      },
      body: {
        hasAttribute: () => !!options.splash,
        appendChild: (node) => notices.push(node.textContent),
      },
      createElement: () => ({ setAttribute() {} }),
      head: {
        appendChild: (node) =>
          queueMicrotask(() => {
            location.hash = "";
            if (options.offlineSDK) node.onerror();
            else node.onload();
          }),
      },
    },
    fetch: async (path, req) => {
      assert.equal(
        path,
        "/api/consultation/" + platform + "-profile?platform=" + platform,
      );
      bodies.push(JSON.parse(req.body));
      return {
        ok: !options.rejectIdentity,
        status: options.rejectIdentity ? 401 : 200,
        json: async () => ({ locale, same_account: options.sameAccount }),
      };
    },
  });
  await setImmediate();
  return { destination, bodies, notices };
}

test("Telegram uses the Android fullscreen inset only until the SDK supplies a safe area", async () => {
  const events = new Map();
  const attributes = new Set();
  const webApp = {
    initData: "launch-data",
    platform: "android",
    version: "9.0",
    isFullscreen: true,
    contentSafeAreaInset: { top: 0 },
    ready() {},
    onEvent(name, listener) {
      events.set(name, listener);
    },
  };
  await open(entry, "fa", webApp.initData, { attributes, webApp });
  assert.deepEqual(
    attributes,
    new Set([
      "data-telegram-fullscreen",
      "data-telegram-fullscreen-inset-fallback",
    ]),
  );
  webApp.contentSafeAreaInset.top = 24;
  events.get("contentSafeAreaChanged")();
  assert.deepEqual(attributes, new Set(["data-telegram-fullscreen"]));
  webApp.isFullscreen = false;
  events.get("fullscreenChanged")();
  assert.equal(attributes.size, 0);
});

test("profile launch stays on the matching site and switches once for another language", async () => {
  assert.deepEqual(await open(entry, "fa"), {
    destination: undefined,
    bodies: [{ init_data: "signed-test-data" }],
    notices: [],
  });
  const { destination } = await open(entry, "en");
  assert.equal(destination.origin, "https://tacticforyou.com");
  assert.equal(destination.search, "?platform=telegram&launch=localized");
  assert.equal(
    new URLSearchParams(destination.hash.slice(1)).get("tgWebAppData"),
    "signed-test-data",
  );
  assert.deepEqual((await open(destination.href, "en")).bodies, []);
});

test("regular launches and unsigned profile links do not look up a customer", async () => {
  for (const [url, identity] of [
    [entry, ""],
    [
      "https://tacticstudio.ir/?platform=telegram&section=services",
      "signed-test-data",
    ],
  ]) {
    const result = await open(url, "en", identity);
    assert.equal(result.destination, undefined);
    assert.deepEqual(result.bodies, []);
  }
});

test("Telegram homepage launches use the signed fragment even without profile parameters or SDK connectivity", async () => {
  for (const url of [
    entry,
    "https://tacticstudio.ir/",
    "https://tacticstudio.ir/?platform=telegram",
  ]) {
    const result = await open(url, "en", "launch-data", { offlineSDK: true });
    assert.deepEqual(result.bodies, [{ init_data: "launch-data" }]);
    assert.equal(result.destination.origin, "https://tacticforyou.com");
    const fragment = new URLSearchParams(result.destination.hash.slice(1));
    assert.equal(fragment.get("tgWebAppData"), "launch-data");
    assert.equal(fragment.get("tgWebAppPlatform"), "android");
    assert.deepEqual(result.notices, []);
  }
});

test("a restored session can use SDK identity, while rejected identity displays a recovery message", async () => {
  assert.equal(
    (await open(entry, "en", "restored-data", { fragment: "" })).destination
      .origin,
    "https://tacticforyou.com",
  );
  const rejected = await open(entry, "en", "bad-data", {
    rejectIdentity: true,
  });
  assert.equal(rejected.destination, undefined);
  assert.match(rejected.notices[0], /reopen it from the bot profile/);
});

for (const platform of ["telegram", "bale"]) {
  test(
    platform +
      " exits the loading screen even for Persian and repairs the entry cookie after a cross-domain account switch",
    async () => {
      const url =
        "https://tacticstudio.ir/?platform=" + platform + "&launch=profile";
      const first = await open(url, "fa", "verified", { splash: true });
      assert.equal(first.destination.origin, "https://tacticstudio.ir");
      assert.equal(first.destination.searchParams.get("launch"), "localized");
      const returning =
        "https://tacticforyou.com/?platform=" +
        platform +
        "&launch=returning&entry=fa&check=test";
      const same = await open(returning, "en", "verified", {
        sameAccount: true,
      });
      assert.equal(same.destination, undefined);
      const changed = await open(returning, "en", "other", {
        sameAccount: false,
      });
      assert.equal(changed.destination.origin, "https://tacticstudio.ir");
      assert.equal(changed.destination.searchParams.get("launch"), "verify");
      assert.equal(
        new URLSearchParams(changed.destination.hash.slice(1)).get(
          "tgWebAppData",
        ),
        "other",
      );
    },
  );
}
