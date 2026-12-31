// Admin product rules: create, update, publish toggle, archive.
// Delete = archive only, so old orders keep working. Changes are audited.
import { Types } from "mongoose";
import { connectDb } from "@/lib/db";
import { Product, computeDerived, type ProductDoc } from "@/models/Product";
import { Category } from "@/models/Category";
import { AuditLog } from "@/models/AuditLog";
import type { AdminActor } from "@/lib/adminGuard";
import type { ProductFormInput } from "@/validators/product";

export class AdminProductError extends Error {}

function slugify(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9\u0980-\u09FF]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return base || `product-${Date.now()}`;
}

async function uniqueSlug(name: string, excludeId?: string): Promise<string> {
  const base = slugify(name);
  let slug = base;
  for (let i = 2; i < 100; i++) {
    const clash = await Product.findOne({
      slug,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    }).lean();
    if (!clash) return slug;
    slug = `${base}-${i}`;
  }
  throw new AdminProductError("Slug তৈরি করা যায়নি — নাম বদলে চেষ্টা করুন।");
}

async function audit(
  actor: AdminActor,
  action: string,
  targetId: string,
  before?: unknown,
  after?: unknown,
): Promise<void> {
  await AuditLog.create({
    actor: new Types.ObjectId(actor.id),
    actorName: actor.name,
    action,
    targetType: "Product",
    targetId,
    before,
    after,
  });
}

export async function createProduct(
  input: ProductFormInput,
  actor: AdminActor,
): Promise<{ id: string; slug: string }> {
  await connectDb();
  const category = await Category.findById(input.categoryId).lean();
  if (!category) throw new AdminProductError("ক্যাটাগরি পাওয়া যায়নি।");

  const slug = await uniqueSlug(input.name);
  const derived = computeDerived(input.variants);
  const doc = await Product.create({
    name: input.name,
    slug,
    sku: input.variants[0]?.sku ?? "",
    brand: input.brand,
    category: category._id,
    categorySlug: category.slug,
    descriptionBn: input.descriptionBn,
    images: input.images.map((img) => ({ url: img.url, publicId: "", alt: img.alt })),
    variants: input.variants,
    specs: input.specs,
    minPrice: derived.minPrice,
    totalStock: derived.totalStock,
    codAvailable: input.codAvailable,
    isPublished: input.isPublished,
    isFeatured: input.isFeatured,
    isNewArrival: input.isNewArrival,
  });
  await audit(actor, "product.create", slug, undefined, { name: input.name });
  return { id: String(doc._id), slug };
}

export async function updateProduct(
  id: string,
  input: ProductFormInput,
  actor: AdminActor,
): Promise<{ slug: string }> {
  await connectDb();
  const product = await Product.findById(id);
  if (!product || product.isArchived)
    throw new AdminProductError("পণ্যটি পাওয়া যায়নি।");
  const category = await Category.findById(input.categoryId).lean();
  if (!category) throw new AdminProductError("ক্যাটাগরি পাওয়া যায়নি।");

  const before = {
    name: product.name,
    variants: product.variants.map((v) => ({ sku: v.sku, price: v.price, stock: v.stock })),
    isPublished: product.isPublished,
  };

  if (product.name !== input.name) product.slug = await uniqueSlug(input.name, id);
  product.name = input.name;
  product.brand = input.brand;
  product.category = category._id;
  product.categorySlug = category.slug;
  product.descriptionBn = input.descriptionBn;
  product.images = input.images.map((img) => ({ url: img.url, publicId: "", alt: img.alt }));
  product.variants = input.variants;
  product.specs = input.specs;
  const derived = computeDerived(input.variants);
  product.minPrice = derived.minPrice;
  product.totalStock = derived.totalStock;
  product.codAvailable = input.codAvailable;
  product.isPublished = input.isPublished;
  product.isFeatured = input.isFeatured;
  product.isNewArrival = input.isNewArrival;
  await product.save();

  await audit(actor, "product.update", product.slug, before, {
    name: input.name,
    variants: input.variants.map((v) => ({ sku: v.sku, price: v.price, stock: v.stock })),
    isPublished: input.isPublished,
  });
  return { slug: product.slug };
}

export async function setProductPublished(
  id: string,
  isPublished: boolean,
  actor: AdminActor,
): Promise<void> {
  await connectDb();
  const product = await Product.findByIdAndUpdate(id, { isPublished }, { returnDocument: "before" });
  if (!product) throw new AdminProductError("পণ্যটি পাওয়া যায়নি।");
  await audit(actor, "product.publish", product.slug, { isPublished: product.isPublished }, { isPublished });
}

export async function archiveProduct(id: string, actor: AdminActor): Promise<void> {
  await connectDb();
  const product = await Product.findByIdAndUpdate(
    id,
    { isArchived: true, isPublished: false },
    { returnDocument: "after" },
  );
  if (!product) throw new AdminProductError("পণ্যটি পাওয়া যায়নি।");
  await audit(actor, "product.archive", product.slug);
}

export interface AdminCategoryOption {
  id: string;
  name: string;
  slug: string;
}

export async function listCategoryOptions(): Promise<AdminCategoryOption[]> {
  await connectDb();
  const docs = await Category.find({ isActive: true }).sort({ sortOrder: 1 }).lean();
  return docs.map((c) => ({ id: String(c._id), name: c.name, slug: c.slug }));
}

export interface AdminProductDetail extends ProductFormInput {
  id: string;
  slug: string;
}

export async function getAdminProduct(id: string): Promise<AdminProductDetail | null> {
  await connectDb();
  const doc = await Product.findById(id).lean<ProductDoc | null>();
  if (!doc || doc.isArchived) return null;
  return {
    id: String(doc._id),
    slug: doc.slug,
    name: doc.name,
    categoryId: String(doc.category),
    brand: doc.brand,
    descriptionBn: doc.descriptionBn,
    images: doc.images.map((img) => ({ url: img.url, alt: img.alt })),
    variants: doc.variants.map((v) => ({
      sku: v.sku,
      color: v.color,
      price: v.price,
      stock: v.stock,
    })),
    specs: doc.specs.map((s) => ({ labelBn: s.labelBn, value: s.value })),
    codAvailable: doc.codAvailable !== false,
    isPublished: doc.isPublished,
    isFeatured: doc.isFeatured,
    isNewArrival: doc.isNewArrival,
  };
}

export type AdminProductRow = Pick<
  ProductDoc,
  "name" | "slug" | "minPrice" | "totalStock" | "isPublished" | "isDemo"
> & { id: string; image: string; categorySlug: string };

export async function listAdminProducts(q?: string): Promise<AdminProductRow[]> {
  await connectDb();
  const filter: Record<string, unknown> = { isArchived: false };
  if (q?.trim())
    filter.name = { $regex: q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  const docs = await Product.find(filter).sort({ createdAt: -1 }).limit(200).lean<ProductDoc[]>();
  return docs.map((d) => ({
    id: String(d._id),
    name: d.name,
    slug: d.slug,
    image: d.images[0]?.url ?? "",
    categorySlug: d.categorySlug,
    minPrice: d.minPrice,
    totalStock: d.totalStock,
    isPublished: d.isPublished,
    isDemo: d.isDemo,
  }));
}
