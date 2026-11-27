import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";
import { imageQuality } from "./lib/image-quality";

const nextConfig: NextConfig = {
  output: "standalone",
  redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www\\.tacticstudio\\.ir" }],
        destination: "https://tacticstudio.ir/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www\\.tacticforyou\\.com" }],
        destination: "https://tacticforyou.com/:path*",
        permanent: true,
      },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  images: {
    qualities: [75, imageQuality],
  },
  outputFileTracingIncludes: {
    "/": ["./content/projects/**/*.md"],
    "/projects/*": ["./content/projects/**/*.md"],
    "/sitemap.xml": ["./content/projects/**/*.md"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const sentryEnabled = Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN?.trim());
const uploadSourceMaps = Boolean(
  sentryEnabled &&
  process.env.SENTRY_ORG?.trim() &&
  process.env.SENTRY_PROJECT?.trim() &&
  process.env.SENTRY_AUTH_TOKEN?.trim(),
);

export default sentryEnabled
  ? withSentryConfig(nextConfig, {
      org: process.env.SENTRY_ORG,
      project: process.env.SENTRY_PROJECT,
      authToken: process.env.SENTRY_AUTH_TOKEN,
      telemetry: false,
      silent: !process.env.CI,
      sourcemaps: { disable: !uploadSourceMaps },
    })
  : nextConfig;
