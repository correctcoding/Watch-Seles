// Shared catalog types used by pages and components (plain, serializable).
// Data comes from MongoDB through lib/catalog.ts.

export interface Category {
  slug: string;
  nameEn: string;
  nameBn: string;
  image: string;
}

export interface ProductVariant {
  sku: string;
  color: string;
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
  categorySlug: string;
  categoryNameEn: string;
  categoryNameBn: string;
  descriptionBn: string;
  images: ProductImage[];
  variants: ProductVariant[];
  specs: { labelBn: string; value: string }[];
  codAvailable: boolean;
  isFeatured: boolean;
  isNew: boolean;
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
