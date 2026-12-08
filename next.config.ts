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
  env: {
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
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default config;
