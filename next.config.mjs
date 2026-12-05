import { isIndexingEnabled } from "./src/lib/indexing.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keeps the app portable to a VPS (node server.js from .next/standalone).
  output: "standalone",
  // Dev only: lets a phone on the same Wi-Fi open the dev server at the
  // laptop's LAN IP (update it if the IP changes; check with `ipconfig`).
  allowedDevOrigins: ["192.168.1.37"],
  images: {
    // 75 is the default; 40 is for photos hidden under a dark overlay (home hero).
    qualities: [40, 75],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Baseline browser protections for every response.
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" }, // nobody else can frame the site (clickjacking)
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
          // Not launched yet: also say it in the HTTP headers, which covers every URL (images, files, API too).
          ...(isIndexingEnabled() ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }]),
        ],
      },
    ];
  },
  experimental: {
    serverActions: {
      // Default is 1MB — too small for photo uploads (server actions receive
      // the file directly). Kept under Vercel's 4.5MB request cap; photos are
      // compressed in the browser first (src/lib/compress-image.js).
      bodySizeLimit: "4mb",
    },
  },
};

export default nextConfig;
