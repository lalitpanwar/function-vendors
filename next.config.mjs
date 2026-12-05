import { isIndexingEnabled } from "./src/lib/indexing.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Dev only: lets a phone on the same Wi-Fi open the dev server at
  // http://192.168.1.37:3000 (this laptop's LAN IP — update it if the IP
  // changes; check with `ipconfig`). Has no effect on production builds.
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
  async redirects() {
    return [
      // Old blog link for the Hindi list; Hindi now lives at its own URL.
      {
        source: "/blog",
        has: [{ type: "query", key: "lang", value: "hi" }],
        destination: "/hi/blog",
        permanent: true,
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
