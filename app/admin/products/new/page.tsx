// Admin: create a new product.
import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/adminGuard";
import { listCategoryOptions } from "@/services/adminProducts";
import ProductForm from "@/components/admin/ProductForm";

export const metadata: Metadata = { title: "New Product — Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  await requireAdminPage();
  const categories = await listCategoryOptions();

  return (
    <div>
      <h1 className="font-display text-2xl">New Product</h1>
      <div className="gold-line mt-3 mb-6 w-24" aria-hidden />
      <ProductForm categories={categories} />
    </div>
  );
}
