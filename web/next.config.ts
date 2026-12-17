import type { NextConfig } from "next";

// The Django API. The browser never calls it directly: /api/* and /media/*
// on this site are proxied to it, so login cookies stay on one domain.
const apiUrl = new URL(process.env.API_URL ?? "http://127.0.0.1:8000");
const api = apiUrl.origin;

// Public pages live in app/[lang]: English at /en/…, Georgian without a prefix
// (/cars shows /ka/cars). These addresses are not public pages (API, files, the
// Georgian-only panel in app/(ka)) and stay as they are.
const NOT_PUBLIC = ["en", "api", "media", "_next", "dealer", "leasing", "members", "overview", "password/set"];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Django URLs end in "/"; keep them as they are when proxying.
  skipTrailingSlashRedirect: true,
  async redirects() {
    return [
      { source: "/ka", destination: "/", permanent: true },
      { source: "/ka/:path+", destination: "/:path+", permanent: true },
    ];
  },
  async rewrites() {
    return [
      { source: "/api/:path*/", destination: `${api}/api/:path*/` },
      { source: "/api/:path*", destination: `${api}/api/:path*` },
      { source: "/media/:path*", destination: `${api}/media/:path*` },
      { source: "/", destination: "/ka" },
      { source: `/:path((?!(?:${NOT_PUBLIC.join("|")})(?:/|$)).+)`, destination: "/ka/:path" },
    ];
  },
  images: {
    // 75 for thumbnails, 90 for the big photos (hero, car page).
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: apiUrl.protocol.replace(":", "") as "http" | "https",
        hostname: apiUrl.hostname,
        port: apiUrl.port,
        pathname: "/media/**",
      },
      // Production photos come from S3/R2; set PHOTOS_HOST to its public host.
      ...(process.env.PHOTOS_HOST
        ? [{ protocol: "https" as const, hostname: process.env.PHOTOS_HOST }]
        : []),
    ],
    // Local dev API runs on 127.0.0.1, which next/image blocks by default.
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production",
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
