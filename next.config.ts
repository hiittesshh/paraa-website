import { join } from "node:path";
import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { assertNoTodos } from "./scripts/todo-guard.mjs";

const nextConfig: NextConfig = {
  // Dev server only: without this, Next blocks its scripts for anyone opening the site by network
  // address (another computer or phone on the same Wi-Fi), so the page loads but nothing moves.
  allowedDevOrigins: ["192.168.*.*"],
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Don't advertise the framework.
  poweredByHeader: false,
  // Security headers on every route. Strict-Transport-Security is left to Vercel. The CSP is
  // frame-ancestors only: a script-src/default-src policy can break Next's inline scripts.
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  // Tailwind runs through PostCSS (postcss.config.mjs), the documented setup. The old custom
  // `@tailwindcss/turbopack` loader rule missed source changes, so new classes didn't appear in dev.
};

export default function config(phase: string): NextConfig {
  // Production builds only, so `next dev` keeps showing the tags. See "Unfinished facts" in the README.
  if (phase === PHASE_PRODUCTION_BUILD) assertNoTodos(join(process.cwd(), "src"));
  return nextConfig;
}
