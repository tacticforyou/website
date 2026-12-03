(function () {
  var query = new URLSearchParams(location.search);
  var platform = query.get("platform");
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
  if (platform !== "telegram" || query.get("launch") !== "profile") return;

  // Capture the launch fragment before the Telegram SDK consumes it.
  var launchParams = new URLSearchParams(location.hash.slice(1));
  async function openProfile() {
    await window.tacticMiniAppReady;
    var app = window.Telegram?.WebApp;
    if (!app?.initData) return;
    var response = await fetch(
      "/api/consultation/telegram-profile?platform=telegram",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ init_data: app.initData }),
        cache: "no-store",
      },
    );
    if (!response.ok) return;
    var result = await response.json();
    var origins = {
      fa: "https://tacticstudio.ir",
      en: "https://tacticforyou.com",
    };
    if (result.locale !== "fa" && result.locale !== "en") return;
    var origin = origins[result.locale];
    if (location.origin === origin) return;

    // Keep the destination inside the same Mini App session. Launch data stays
    // in the fragment, which is not sent in the HTTP request to the site.
    var destination = new URL("/?platform=telegram", origin);
    var fragment = new URLSearchParams();
    for (var [key, value] of launchParams) {
      if (key.startsWith("tgWebApp")) fragment.set(key, value);
    }
    fragment.set("tgWebAppData", app.initData);
    fragment.set("tgWebAppPlatform", app.platform);
    fragment.set("tgWebAppVersion", app.version);
    destination.hash = fragment.toString();
    location.replace(destination.href);
  }
  // If the SDK or Hub is unavailable, the current website remains usable.
  openProfile().catch(function () {});
})();
