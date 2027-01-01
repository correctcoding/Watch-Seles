// sitemap.xml — static pages + categories + all published products.
import type { MetadataRoute } from "next";
import { connectDb } from "@/lib/db";
import { Product } from "@/models/Product";
import { Category } from "@/models/Category";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connectDb();
  const [products, categories] = await Promise.all([
    Product.find({ isPublished: true, isArchived: false })
      .select("slug updatedAt")
      .lean(),
    Category.find({ isActive: true }).select("slug").lean(),
  ]);

  return [
    { url: `${BASE}/`, changeFrequency: "daily", priority: 1 },
    { url: `${BASE}/shop`, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE}/track-order`, priority: 0.5 },
    { url: `${BASE}/contact`, priority: 0.5 },
    { url: `${BASE}/policy/delivery`, priority: 0.4 },
    { url: `${BASE}/policy/return`, priority: 0.4 },
    ...categories.map((c) => ({
      url: `${BASE}/shop?category=${c.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...products.map((p) => ({
      url: `${BASE}/product/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
