import { readFileSync, realpathSync } from "node:fs";
import { concurrently } from "concurrently";
import { developmentPorts } from "../lib/i18n/development.mjs";

const local = process.argv[2] === "local";
const mode = local ? "fa" : (process.argv[2] ?? "both");
if (
  process.argv.length > 3 ||
  (mode !== "both" && !Object.hasOwn(developmentPorts, mode))
) {
  console.error("Usage: node scripts/dev.mjs [both|fa|en|local]");
  process.exit(1);
}

if (local) {
  const port = developmentPorts.fa;
  console.log(`Blog editor: http://localhost:${port}/editor/blog`);
  // Reuse a Next dev server only if its lock belongs to this checkout.
  let running = false;
  try {
    const lock = JSON.parse(readFileSync(".next-fa/dev/lock", "utf8"));
    running =
      lock.port === port &&
      Number.isInteger(lock.pid) &&
      realpathSync(`/proc/${lock.pid}/cwd`) === process.cwd() &&
      readFileSync(`/proc/${lock.pid}/comm`, "utf8").startsWith("next-server");
  } catch {
    // No active local lock. Let Next handle port conflicts and stale locks.
  }
  if (running) {
    console.log("Using the running Persian preview.");
    process.exit(0);
  }
}

const locales = mode === "both" ? Object.keys(developmentPorts) : [mode];
const { result } = concurrently(
  locales.map((locale) => ({
    name: locale,
    command: `next dev --hostname ${local ? "127.0.0.1" : "0.0.0.0"} --port ${developmentPorts[locale]}`,
    env: {
      NODE_ENV: "development",
      SITE_LOCALE: locale,
      SITE_URL: "",
    },
  })),
  {
    prefix: "name",
    killOthersOn: ["success", "failure"],
    successCondition: "all",
  },
);

try {
  await result;
} catch {
  process.exitCode = 1;
}
