import type { NextConfig } from "next";
import {
  PHASE_DEVELOPMENT_SERVER,
  PHASE_PRODUCTION_BUILD,
} from "next/constants";
import { withSentryConfig } from "@sentry/nextjs/config";
import { imageQuality } from "./lib/image-quality";
import { parseLocale, locales, localeSettings } from "./lib/i18n/locales";

export default function configure(phase: string): NextConfig {
  const nextConfig: NextConfig = {
    distDir:
      phase === PHASE_DEVELOPMENT_SERVER
        ? `.next-${parseLocale(process.env.SITE_LOCALE)}`
        : ".next",
    output: "standalone",
    async rewrites() {
      const domains = locales.map((locale) => ({
        locale,
        host: {
          type: "host" as const,
          value: new URL(localeSettings[locale].origin).hostname.replaceAll(
            ".",
            "\\.",
          ),
        },
      }));
      // These rules are mutually exclusive. Skip infrastructure, public assets,
      // and the mini-app destination from the preceding rewrite.
      const source =
        "/:path((?!_next/|_vercel/|api/|images/|audio/|licenses/|icon\\.svg$|favicon\\.ico$|consultation-bootstrap\\.js$|robots\\.txt$|sitemap\\.xml$|mini-app-entry$).*)";
      return {
        beforeFiles: [
          {
            source: "/",
            has: [
              { type: "query", key: "platform", value: "(?:telegram|bale)" },
              { type: "query", key: "launch", value: "(?:profile|verify)" },
            ],
            missing: [
              { type: "query", key: "consultation" },
              { type: "query", key: "section" },
            ],
            destination: "/mini-app-entry",
          },
          ...domains.map(({ locale, host }) => ({
            source,
            has: [host],
            destination: `/${locale}/:path`,
          })),
          {
            source,
            missing: domains.map(({ host }) => host),
            destination: `/preview-${parseLocale(process.env.SITE_LOCALE)}/:path`,
          },
        ],
        afterFiles: [],
        fallback: [],
      };
    },
    // Bound page-data/prerender workers on thread-limited hosting builders.
    experimental: {
      cpus: phase === PHASE_PRODUCTION_BUILD ? 2 : undefined,
    },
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
      "/*": [
        "./content/landing/*.md",
        "./content/projects/**/*.md",
        "./content/blog/**/*.md",
      ],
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

  return sentryEnabled
    ? withSentryConfig(nextConfig, {
        org: process.env.SENTRY_ORG,
        project: process.env.SENTRY_PROJECT,
        authToken: process.env.SENTRY_AUTH_TOKEN,
        telemetry: false,
        silent: !process.env.CI,
        sourcemaps: { disable: !uploadSourceMaps },
      })
    : nextConfig;
}
