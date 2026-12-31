// Shared catalog types used by pages and components.
// In phase 2 the data source becomes MongoDB, but these shapes stay the same.

export type CategorySlug = "mens" | "womens" | "couple" | "smart";

export interface Category {
  slug: CategorySlug;
  nameEn: string; // short English name for menus/headings
  nameBn: string; // Bangla label shown under headings
  image: string;
}

export interface ProductVariant {
  sku: string;
  color: string; // e.g. "Gold / Black"
  price: number; // whole taka
  stock: number;
}

export interface ProductImage {
  src: string;
  alt: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  categorySlug: CategorySlug;
  descriptionBn: string;
  images: ProductImage[];
  variants: ProductVariant[];
  specs: { labelBn: string; value: string }[];
  isFeatured: boolean; // shown in "Best Sellers" (admin-controlled later)
  isNew: boolean; // shown in "New Arrivals"
  createdAt: string; // ISO date
}

export type SortKey = "new" | "price-asc" | "price-desc";

export interface ProductQuery {
  category?: string;
  q?: string;
  price?: string; // "0-1000" | "1000-2000" | "2000-"
  sort?: SortKey;
  page?: number;
  perPage?: number;
}

export interface ProductPage {
  items: Product[];
  total: number;
  page: number;
  totalPages: number;
}
