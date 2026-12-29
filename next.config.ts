import type { NextConfig } from "next";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  portraits,
  portraitUrl,
  type PortraitKind,
} from "./src/features/home/media";

function hasPortrait(kind: PortraitKind) {
  return String(
    portraits[kind].widths.every((width) =>
      existsSync(
        resolve(process.cwd(), "public", "." + portraitUrl(kind, width)),
      ),
    ),
  );
}

const config: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
  devIndicators: false,
  poweredByHeader: false,
  // Finish metadata before streaming so an unknown or unpublished case can send 404.
  htmlLimitedBots: /.*/,
  ...(process.env.MNH_WORKER_BUILD === "1" && {
    // OpenNext imports every traced WASM file. Keep the generated PostgreSQL
    // compiler under src/generated and exclude unrelated package binaries.
    outputFileTracingExcludes: { "/*": ["./node_modules/**/*.wasm"] },
    turbopack: {
      resolveAlias: {
        "@/generated/prisma/client": "./src/generated/prisma-workerd/client.ts",
      },
    },
  }),
  env: {
    MNH_PUBLISHED_CONTENT:
      process.env.CMS_PUBLISHED_CONTENT === "true" ? "1" : "0",
    MNH_PROFESSIONAL_PORTRAIT: hasPortrait("professional"),
    MNH_CASUAL_PORTRAIT: hasPortrait("casual"),
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            value:
              "object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
          },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      },
    ];
  },
};

export default config;
