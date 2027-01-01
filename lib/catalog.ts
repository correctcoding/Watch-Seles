// Catalog data access (MongoDB). Pages call ONLY these functions.
// Returns plain serializable objects, never Mongoose documents.
import { connectDb } from "@/lib/db";
import { Category as CategoryModel, type CategoryDoc } from "@/models/Category";
import { Product as ProductModel, type ProductDoc } from "@/models/Product";
import { escapeRegex } from "@/validators/common";
import type {
  Category,
  Product,
  ProductPage,
  ProductQuery,
} from "@/types/catalog";

const PER_PAGE = 8;
const PUBLIC_FILTER = { isPublished: true, isArchived: false };

function toCategory(doc: CategoryDoc): Category {
  return {
    slug: doc.slug,
    nameEn: doc.name,
    nameBn: doc.nameBn,
    image: doc.image,
  };
}

function toProduct(doc: ProductDoc, categories: Map<string, CategoryDoc>): Product {
  const category = categories.get(doc.categorySlug);
  return {
    id: String(doc._id),
    slug: doc.slug,
    name: doc.name,
    categorySlug: doc.categorySlug,
    categoryNameEn: category?.name ?? doc.categorySlug,
    categoryNameBn: category?.nameBn ?? "",
    descriptionBn: doc.descriptionBn,
    images: doc.images.map((img) => ({ src: img.url, alt: img.alt || doc.name })),
    variants: doc.variants.map((v) => ({
      sku: v.sku,
      color: v.color,
      price: v.price,
      stock: v.stock,
    })),
    specs: doc.specs.map((s) => ({ labelBn: s.labelBn, value: s.value })),
    codAvailable: doc.codAvailable !== false,
    isFeatured: doc.isFeatured,
    isNew: doc.isNewArrival,
    createdAt: doc.createdAt.toISOString(),
  };
}

async function categoryMap(): Promise<Map<string, CategoryDoc>> {
  const docs = await CategoryModel.find({ isActive: true })
    .sort({ sortOrder: 1 })
    .lean<CategoryDoc[]>();
  return new Map(docs.map((d) => [d.slug, d]));
}

export async function getCategories(): Promise<Category[]> {
  await connectDb();
  return [...(await categoryMap()).values()].map(toCategory);
}

export async function getCategory(slug: string): Promise<Category | undefined> {
  await connectDb();
  const doc = await CategoryModel.findOne({ slug, isActive: true }).lean<CategoryDoc>();
  return doc ? toCategory(doc) : undefined;
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  await connectDb();
  const doc = await ProductModel.findOne({ slug, ...PUBLIC_FILTER }).lean<ProductDoc>();
  if (!doc) return undefined;
  return toProduct(doc, await categoryMap());
}

/** Products by id (wishlist). Keeps the input order, skips missing ones. */
export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  if (ids.length === 0) return [];
  await connectDb();
  const docs = await ProductModel.find({ _id: { $in: ids }, ...PUBLIC_FILTER })
    .lean<ProductDoc[]>();
  const categories = await categoryMap();
  const byId = new Map(docs.map((d) => [String(d._id), d]));
  return ids
    .map((id) => byId.get(id))
    .filter((d): d is ProductDoc => !!d)
    .map((d) => toProduct(d, categories));
}

export async function getNewArrivals(limit = 4): Promise<Product[]> {
  await connectDb();
  const docs = await ProductModel.find({ ...PUBLIC_FILTER, isNewArrival: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean<ProductDoc[]>();
  const cats = await categoryMap();
  return docs.map((d) => toProduct(d, cats));
}

export async function getFeatured(limit = 4): Promise<Product[]> {
  await connectDb();
  const docs = await ProductModel.find({ ...PUBLIC_FILTER, isFeatured: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean<ProductDoc[]>();
  const cats = await categoryMap();
  return docs.map((d) => toProduct(d, cats));
}

export async function getRelated(product: Product, limit = 4): Promise<Product[]> {
  await connectDb();
  const docs = await ProductModel.find({
    ...PUBLIC_FILTER,
    categorySlug: product.categorySlug,
    _id: { $ne: product.id },
  })
    .limit(limit)
    .lean<ProductDoc[]>();
  const cats = await categoryMap();
  return docs.map((d) => toProduct(d, cats));
}

function parsePriceRange(range?: string): { min: number; max: number | null } {
  if (range === "0-1000") return { min: 0, max: 1000 };
  if (range === "1000-2000") return { min: 1000, max: 2000 };
  if (range === "2000-") return { min: 2000, max: null };
  return { min: 0, max: null };
}

export async function queryProducts(query: ProductQuery): Promise<ProductPage> {
  await connectDb();
  const { min, max } = parsePriceRange(query.price);

  const filter: Record<string, unknown> = { ...PUBLIC_FILTER };
  if (query.category) filter.categorySlug = query.category;
  filter.minPrice = max === null ? { $gte: min } : { $gte: min, $lte: max };
  if (query.q) filter.name = { $regex: escapeRegex(query.q.trim()), $options: "i" };

  const sort: Record<string, 1 | -1> =
    query.sort === "price-asc"
      ? { minPrice: 1 }
      : query.sort === "price-desc"
        ? { minPrice: -1 }
        : { createdAt: -1 };

  const perPage = query.perPage ?? PER_PAGE;
  const total = await ProductModel.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(Math.max(1, query.page ?? 1), totalPages);

  const docs = await ProductModel.find(filter)
    .sort(sort)
    .skip((page - 1) * perPage)
    .limit(perPage)
    .lean<ProductDoc[]>();
  const cats = await categoryMap();

  return { items: docs.map((d) => toProduct(d, cats)), total, page, totalPages };
}
