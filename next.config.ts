// Next.js config. Kept minimal on purpose — easy to understand and deploy.
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/dt8wjmyob/**",
      },
    ],
    unoptimized: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Allows the live dev preview inside the sandbox; harmless in production.
  allowedDevOrigins: ["*.e2b.app"],
  // Old admin login URL → the single /login page.
  async redirects() {
    return [
      { source: "/admin/login", destination: "/login", permanent: false },
    ];
  },
  // Security headers on every response. X-Frame-Options is skipped in the
  // sandbox preview (DEV_IFRAME_COOKIES=true) because the preview itself
  // shows the site inside an iframe; production always sends it.
  async headers() {
    const devPreview = process.env.DEV_IFRAME_COOKIES === "true";
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          ...(devPreview
            ? []
            : [{ key: "X-Frame-Options", value: "SAMEORIGIN" }]),
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
