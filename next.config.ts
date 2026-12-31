// Next.js config. Kept minimal on purpose — easy to understand and deploy.
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
};

export default nextConfig;
