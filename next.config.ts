import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Compile-time checking of every internal <Link href> (see CLAUDE.md §4).
  typedRoutes: true,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 85],
    // Vercel counts every size of every image it prepares (transformations and
    // cache writes, with a monthly allowance). Two settings keep that low:
    // prepared images are kept for 31 days, the longest Vercel allows, instead
    // of Next.js's 4 hours (reviewer photos from Google ask for one day)...
    minimumCacheTTL: 60 * 60 * 24 * 31,
    // ...and pages offer four widths instead of the default eight. All four
    // are in the default list, so sizes prepared before this change are reused.
    deviceSizes: [640, 828, 1200, 1920],
    remotePatterns: [
      // Instagram media (feed carousel). Add a photography CDN here if one is used.
      { protocol: "https", hostname: "**.cdninstagram.com" },
      { protocol: "https", hostname: "**.fbcdn.net" },
      // Reviewer profile photos in the Google reviews carousel.
      { protocol: "https", hostname: "**.googleusercontent.com" },
    ],
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
  // Slug changes must be redirected here so indexed URLs never 404 (CLAUDE.md §7).
  async redirects() {
    return [
      // JDM Import Service was removed on 2026-09-07; keep the indexed URL alive.
      {
        source: "/services/jdm-import-service",
        destination: "/services",
        permanent: true,
      },
      // Pre-purchase inspections and track prep were removed on 2026-09-11
      // (not offered).
      {
        source: "/services/pre-purchase-inspections",
        destination: "/services",
        permanent: true,
      },
      {
        source: "/services/track-prep",
        destination: "/services",
        permanent: true,
      },
      // The client asked to hide every individual service page for now
      // (2026-10-21). Temporary (307) so search engines keep the URLs; remove it
      // when `servicePages` in src/content/visibility.ts is switched back on
      // (next.config cannot import from src/, so a test keeps the two in step).
      {
        source: "/services/:slug",
        destination: "/services",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
