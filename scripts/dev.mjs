import { concurrently } from "concurrently";
import { developmentPorts } from "../lib/i18n/development.mjs";

const mode = process.argv[2] ?? "both";
if (
  process.argv.length > 3 ||
  (mode !== "both" && !Object.hasOwn(developmentPorts, mode))
) {
  console.error("Usage: node scripts/dev.mjs [both|fa|en]");
  process.exit(1);
}

const locales = mode === "both" ? Object.keys(developmentPorts) : [mode];
const { result } = concurrently(
  locales.map((locale) => ({
    name: locale,
    command: `next dev --hostname 0.0.0.0 --port ${developmentPorts[locale]}`,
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
