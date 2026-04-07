import { createRequire } from "node:module";
const require = createRequire(import.meta.url);

const {
  getImageRemotePatterns,
  buildCSP,
  securityHeaders,
} = require("./src/config/security.config.cjs");

/** @type {import('next').NextConfig} */
const nextConfig = {
  // ── Security Headers ──────────────────────────────────
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [{ key: "Content-Security-Policy", value: buildCSP() }, ...securityHeaders],
      },
    ];
  },

  // ── Images ────────────────────────────────────────────
  images: {
    remotePatterns: getImageRemotePatterns(),
    formats: ["image/avif", "image/webp"],
  },

  // ── Cache Components (Next.js 16+ — enables 'use cache' directive) ──
  cacheComponents: true,

  // ── Experimental ──────────────────────────────────────
  experimental: {
    serverActions: {
      bodySizeLimit: "4mb",
    },
  },
};

export default nextConfig;
