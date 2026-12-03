(function () {
  var platform = new URLSearchParams(location.search).get("platform");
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
})();
