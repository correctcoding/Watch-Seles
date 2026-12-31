// Catalog data access. Pages call ONLY these functions, so in phase 2 the
// demo data can be swapped for MongoDB queries without touching any page.

import { demoCategories, demoProducts } from "@/lib/dev/demo-data";
import { minPrice } from "@/lib/format";
import type {
  Category,
  Product,
  ProductPage,
  ProductQuery,
} from "@/types/catalog";

const PER_PAGE = 8;

export function getCategories(): Category[] {
  return demoCategories;
}

export function getCategory(slug: string): Category | undefined {
  return demoCategories.find((c) => c.slug === slug);
}

export function getProductBySlug(slug: string): Product | undefined {
  return demoProducts.find((p) => p.slug === slug);
}

export function getNewArrivals(limit = 4): Product[] {
  return [...demoProducts]
    .filter((p) => p.isNew)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

export function getFeatured(limit = 4): Product[] {
  return demoProducts.filter((p) => p.isFeatured).slice(0, limit);
}

export function getRelated(product: Product, limit = 4): Product[] {
  return demoProducts
    .filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id)
    .slice(0, limit);
}

function parsePriceRange(range?: string): { min: number; max: number } {
  if (range === "0-1000") return { min: 0, max: 1000 };
  if (range === "1000-2000") return { min: 1000, max: 2000 };
  if (range === "2000-") return { min: 2000, max: Infinity };
  return { min: 0, max: Infinity };
}

/** Filter + sort + paginate products. Mirrors the MongoDB query of phase 2. */
export function queryProducts(query: ProductQuery): ProductPage {
  const { min, max } = parsePriceRange(query.price);
  const q = query.q?.trim().toLowerCase() ?? "";

  let items = demoProducts.filter((p) => {
    if (query.category && p.categorySlug !== query.category) return false;
    const price = minPrice(p);
    if (price < min || price > max) return false;
    if (q && !p.name.toLowerCase().includes(q)) return false;
    return true;
  });

  switch (query.sort) {
    case "price-asc":
      items = [...items].sort((a, b) => minPrice(a) - minPrice(b));
      break;
    case "price-desc":
      items = [...items].sort((a, b) => minPrice(b) - minPrice(a));
      break;
    default:
      items = [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  const perPage = query.perPage ?? PER_PAGE;
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(Math.max(1, query.page ?? 1), totalPages);

  return {
    items: items.slice((page - 1) * perPage, page * perPage),
    total,
    page,
    totalPages,
  };
}
