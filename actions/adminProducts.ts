"use server";
// Admin product actions. Every action re-checks the admin role on the
// server (requireAdminAction) — never trust the client or middleware alone.

import { revalidatePath } from "next/cache";
import { requireAdminAction, NotAdminError } from "@/lib/adminGuard";
import { productFormSchema } from "@/validators/product";
import { objectIdSchema } from "@/validators/common";
import {
  AdminProductError,
  archiveProduct,
  createProduct,
  setProductPublished,
  updateProduct,
} from "@/services/adminProducts";

type Result<T = null> = { ok: true; data: T } | { ok: false; error: string };

const GENERIC = "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।";
const NO_ACCESS = "আপনার অ্যাডমিন অনুমতি নেই।";

function revalidateShop(slug?: string) {
  revalidatePath("/");
  revalidatePath("/shop");
  if (slug) revalidatePath(`/product/${slug}`);
  revalidatePath("/admin/products");
}

export async function createProductAction(input: unknown): Promise<Result<{ id: string }>> {
  try {
    const actor = await requireAdminAction();
    const parsed = productFormSchema.safeParse(input);
    if (!parsed.success)
      return { ok: false, error: parsed.error.issues[0]?.message ?? GENERIC };
    const { id, slug } = await createProduct(parsed.data, actor);
    revalidateShop(slug);
    return { ok: true, data: { id } };
  } catch (err) {
    if (err instanceof NotAdminError) return { ok: false, error: NO_ACCESS };
    if (err instanceof AdminProductError) return { ok: false, error: err.message };
    console.error("createProductAction:", (err as Error).message);
    return { ok: false, error: GENERIC };
  }
}

export async function updateProductAction(id: unknown, input: unknown): Promise<Result> {
  try {
    const actor = await requireAdminAction();
    const idParsed = objectIdSchema.safeParse(id);
    const parsed = productFormSchema.safeParse(input);
    if (!idParsed.success || !parsed.success)
      return { ok: false, error: parsed.success ? GENERIC : parsed.error.issues[0]?.message ?? GENERIC };
    const { slug } = await updateProduct(idParsed.data, parsed.data, actor);
    revalidateShop(slug);
    return { ok: true, data: null };
  } catch (err) {
    if (err instanceof NotAdminError) return { ok: false, error: NO_ACCESS };
    if (err instanceof AdminProductError) return { ok: false, error: err.message };
    console.error("updateProductAction:", (err as Error).message);
    return { ok: false, error: GENERIC };
  }
}

export async function setPublishedAction(id: unknown, isPublished: boolean): Promise<Result> {
  try {
    const actor = await requireAdminAction();
    const idParsed = objectIdSchema.safeParse(id);
    if (!idParsed.success) return { ok: false, error: GENERIC };
    await setProductPublished(idParsed.data, Boolean(isPublished), actor);
    revalidateShop();
    return { ok: true, data: null };
  } catch (err) {
    if (err instanceof NotAdminError) return { ok: false, error: NO_ACCESS };
    if (err instanceof AdminProductError) return { ok: false, error: err.message };
    console.error("setPublishedAction:", (err as Error).message);
    return { ok: false, error: GENERIC };
  }
}

export async function archiveProductAction(id: unknown): Promise<Result> {
  try {
    const actor = await requireAdminAction();
    const idParsed = objectIdSchema.safeParse(id);
    if (!idParsed.success) return { ok: false, error: GENERIC };
    await archiveProduct(idParsed.data, actor);
    revalidateShop();
    return { ok: true, data: null };
  } catch (err) {
    if (err instanceof NotAdminError) return { ok: false, error: NO_ACCESS };
    if (err instanceof AdminProductError) return { ok: false, error: err.message };
    console.error("archiveProductAction:", (err as Error).message);
    return { ok: false, error: GENERIC };
  }
}
