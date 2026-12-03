import * as Sentry from "@sentry/nextjs";
import { sentryOptions } from "./lib/observability/sentry-options";

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN?.trim();

// Mini App launch URLs can carry signed identity data in their fragment.
// Keep those journeys outside browser telemetry entirely.
const miniApp = ["telegram", "bale"].includes(
  new URLSearchParams(location.search).get("platform") ?? "",
);

if (dsn && !miniApp) {
  Sentry.init(sentryOptions(dsn));
}
