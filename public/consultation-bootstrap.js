(function () {
  var query = new URLSearchParams(location.search);
  var launchParams = new URLSearchParams(location.hash.slice(1));
  var signedData = launchParams.get("tgWebAppData");
  var platform = query.get("platform");
  var launch = query.get("launch");
  var splash = document.body?.hasAttribute("data-mini-app-entry");
  var profile =
    (splash || location.pathname === "/") &&
    (!platform || platform === "telegram" || platform === "bale") &&
    !query.has("section") &&
    !query.has("consultation") &&
    (splash ||
      launch === "profile" ||
      launch === "returning" ||
      (!query.has("launch") && !!signedData));
  if (profile && !platform) {
    platform = "telegram";
    var entry = new URL(location.href);
    entry.searchParams.set("platform", platform);
    history.replaceState(history.state, "", entry.href);
  }
  if (platform !== "telegram" && platform !== "bale") return;
  window.tacticMiniAppReady = new Promise(function (resolve, reject) {
    var script = document.createElement("script");
    var timeout = setTimeout(function () {
      reject(new Error("mini_app_unavailable"));
    }, 12000);
    script.src =
      platform === "telegram"
        ? "https://telegram.org/js/telegram-web-app.js"
        : "https://tapi.bale.ai/miniapp.js";
    script.async = false;
    script.onload = function () {
      clearTimeout(timeout);
      if (platform === "telegram") {
        var app = window.Telegram?.WebApp;
        if (app) {
          function updateFullscreenInset() {
            document.documentElement.toggleAttribute(
              "data-telegram-fullscreen",
              app.isFullscreen,
            );
            document.documentElement.toggleAttribute(
              "data-telegram-fullscreen-inset-fallback",
              app.platform === "android" &&
                app.isFullscreen &&
                !(app.contentSafeAreaInset?.top > 0),
            );
          }
          app.onEvent("fullscreenChanged", updateFullscreenInset);
          app.onEvent("contentSafeAreaChanged", updateFullscreenInset);
          updateFullscreenInset();
        }
      }
      resolve();
    };
    script.onerror = function () {
      clearTimeout(timeout);
      reject(new Error("mini_app_unavailable"));
    };
    document.head.appendChild(script);
  });
  // The form reports SDK failures; avoid an unhandled rejection before it opens.
  window.tacticMiniAppReady.catch(function () {});
  if (!profile) return;

  function miniApp() {
    return platform === "bale" ? window.Bale?.WebApp : window.Telegram?.WebApp;
  }
  window.tacticMiniAppReady
    .then(function () {
      miniApp()?.ready();
    })
    .catch(function () {});
  async function openProfile() {
    // Telegram delivers signed data in the launch URL. On a restored view
    // the SDK can also recover it from its session on the current origin.
    var initData = signedData;
    if (!initData) {
      await window.tacticMiniAppReady;
      initData = miniApp()?.initData;
    }
    if (!initData) throw new Error("identity");
    var response = await fetch(
      "/api/consultation/" + platform + "-profile?platform=" + platform,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Tactic-Account-Check": query.get("check") || "",
        },
        body: JSON.stringify({ init_data: initData }),
        cache: "no-store",
      },
    );
    if (!response.ok)
      throw new Error(response.status === 401 ? "identity" : "lookup");
    var result = await response.json();
    var origins = {
      fa: "https://tacticstudio.ir",
      en: "https://tacticforyou.com",
    };
    if (result.locale !== "fa" && result.locale !== "en")
      throw new Error("lookup");
    if (
      location.hostname === "localhost" &&
      ["3100", "3101"].includes(location.port)
    ) {
      origins = { fa: "http://localhost:3100", en: "http://localhost:3101" };
    }
    var origin = origins[result.locale];
    var nextLaunch = "localized";
    var entryLocale = query.get("entry");
    // When accounts change across domains, replace the cookie on the original
    // entry domain too. The verify launch always skips the cached redirect.
    if (
      launch === "returning" &&
      !result.same_account &&
      (entryLocale === "fa" || entryLocale === "en") &&
      origins[entryLocale] !== location.origin
    ) {
      origin = origins[entryLocale];
      nextLaunch = "verify";
    }
    if (location.origin === origin && !splash) return;

    // Keep the destination inside the same Mini App session. Launch data stays
    // in the fragment, which is not sent in the HTTP request to the site.
    var destination = new URL("/", origin);
    destination.searchParams.set("platform", platform);
    destination.searchParams.set("launch", nextLaunch);
    var fragment = new URLSearchParams();
    for (var [key, value] of launchParams) {
      if (key.startsWith("tgWebApp")) fragment.set(key, value);
    }
    fragment.set("tgWebAppData", initData);
    var app = miniApp();
    if (app?.platform) fragment.set("tgWebAppPlatform", app.platform);
    if (app?.version) fragment.set("tgWebAppVersion", app.version);
    destination.hash = fragment.toString();
    location.replace(destination.href);
  }
  openProfile().catch(function (error) {
    var fa = document.documentElement.lang === "fa";
    var status = document.createElement("p");
    status.className = "telegram-profile-notice";
    status.setAttribute("role", "status");
    if (error.message === "identity") {
      status.textContent = fa
        ? "برای تشخیص زبان، مینی‌اپ را ببندید و از پروفایل ربات دوباره باز کنید."
        : "Close the Mini App and reopen it from the bot profile to use your saved language.";
    } else {
      status.textContent = fa
        ? "ارتباط برای دریافت زبان برقرار نشد. دوباره مینی‌اپ را باز کنید."
        : "Could not load your saved language. Open the Mini App again to retry.";
    }
    document.body.appendChild(status);
  });
})();
