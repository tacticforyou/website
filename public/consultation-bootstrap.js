(function () {
  var query = new URLSearchParams(location.search);
  var launchParams = new URLSearchParams(location.hash.slice(1));
  var signedData = launchParams.get("tgWebAppData");
  var platform = query.get("platform");
  var profile =
    location.pathname === "/" &&
    (!platform || platform === "telegram") &&
    !query.has("section") &&
    !query.has("consultation") &&
    (query.get("launch") === "profile" ||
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

  window.tacticMiniAppReady
    .then(function () {
      window.Telegram?.WebApp?.ready();
    })
    .catch(function () {});
  async function openProfile() {
    // Telegram delivers signed data in the launch URL. On a restored view
    // the SDK can also recover it from its session on the current origin.
    var initData = signedData;
    if (!initData) {
      await window.tacticMiniAppReady;
      initData = window.Telegram?.WebApp?.initData;
    }
    if (!initData) throw new Error("identity");
    var response = await fetch(
      "/api/consultation/telegram-profile?platform=telegram",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
    var origin = origins[result.locale];
    if (location.origin === origin) return;

    // Keep the destination inside the same Mini App session. Launch data stays
    // in the fragment, which is not sent in the HTTP request to the site.
    var destination = new URL("/?platform=telegram&launch=localized", origin);
    var fragment = new URLSearchParams();
    for (var [key, value] of launchParams) {
      if (key.startsWith("tgWebApp")) fragment.set(key, value);
    }
    fragment.set("tgWebAppData", initData);
    var app = window.Telegram?.WebApp;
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
