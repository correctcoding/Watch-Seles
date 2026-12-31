// Admin categories: list + add/edit (client form).
import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/adminGuard";
import { listAllCategories } from "@/services/adminMisc";
import CategoryManager, { type CategoryRow } from "@/components/admin/CategoryManager";

export const metadata: Metadata = { title: "Categories — Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  await requireAdminPage();
  const docs = await listAllCategories();
  const rows: CategoryRow[] = docs.map((c) => ({
    name: c.name,
    nameBn: c.nameBn ?? "",
    slug: c.slug,
    sortOrder: c.sortOrder ?? 0,
    isActive: c.isActive,
  }));

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-2xl">Categories</h1>
      <p className="mt-1 font-bangla text-xs text-mist">
        slug একবার দিলে আর বদলাবেন না — পণ্যের লিংক এর উপর নির্ভর করে। বন্ধ করলে
        দোকানে দেখাবে না, পণ্য মুছে যাবে না।
      </p>
      <CategoryManager categories={rows} />
    </div>
  );
}
