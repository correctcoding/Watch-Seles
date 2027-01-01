// robots.txt — keep crawlers out of admin/checkout/account areas.
import type { MetadataRoute } from "next";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/account", "/checkout", "/order/", "/print/", "/api/"],
    },
    sitemap: `${BASE}/sitemap.xml`,
  };
}
