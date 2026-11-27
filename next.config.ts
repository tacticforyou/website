import type { NextConfig } from "next";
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

export default nextConfig;
