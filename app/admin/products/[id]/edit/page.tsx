// Admin: edit an existing product (every detail editable).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/adminGuard";
import { getAdminProduct, listCategoryOptions } from "@/services/adminProducts";
import ProductForm from "@/components/admin/ProductForm";

export const metadata: Metadata = { title: "Edit Product — Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

interface EditPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: EditPageProps) {
  await requireAdminPage();
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/i.test(id)) notFound();
  const [product, categories] = [await getAdminProduct(id), await listCategoryOptions()];
  if (!product) notFound();

  return (
    <div>
      <h1 className="font-display text-2xl">Edit Product</h1>
      <p className="mt-1 line-clamp-1 text-sm text-mist">{product.name}</p>
      <div className="gold-line mt-3 mb-6 w-24" aria-hidden />
      <ProductForm categories={categories} initial={product} />
    </div>
  );
}
