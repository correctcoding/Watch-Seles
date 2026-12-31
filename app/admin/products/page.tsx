// Admin product list: search, publish toggle, edit, archive.
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Plus, Search } from "lucide-react";
import { requireAdminPage } from "@/lib/adminGuard";
import { listAdminProducts } from "@/services/adminProducts";
import { formatTaka } from "@/lib/format";
import ProductRowActions from "@/components/admin/ProductRowActions";

export const metadata: Metadata = { title: "Products — Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

interface AdminProductsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminProductsPage({ searchParams }: AdminProductsPageProps) {
  await requireAdminPage();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : undefined;
  const products = await listAdminProducts(q);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl">Products</h1>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 bg-gold px-4 py-2 text-sm font-medium text-ink hover:bg-gold-bright"
        >
          <Plus className="h-4 w-4" aria-hidden /> New Product
        </Link>
      </div>

      <form method="GET" className="relative mt-5 max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" aria-hidden />
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="পণ্য খুঁজুন..."
          className="w-full rounded-xs border border-line bg-raised py-2 pl-9 pr-3 font-bangla text-sm placeholder:text-mist focus:border-gold focus:outline-none"
        />
      </form>

      {products.length === 0 ? (
        <div className="mt-10 rounded-xs border border-line bg-coal p-10 text-center">
          <p className="font-bangla text-mist">কোনো পণ্য নেই। উপরের &ldquo;New Product&rdquo; বাটন দিয়ে পণ্য যোগ করুন।</p>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto rounded-xs border border-line">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line bg-coal font-bangla text-xs text-mist">
              <tr>
                <th className="px-3 py-2.5">পণ্য</th>
                <th className="px-3 py-2.5">দাম</th>
                <th className="px-3 py-2.5">স্টক</th>
                <th className="px-3 py-2.5">প্রকাশিত</th>
                <th className="px-3 py-2.5 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-raised/50">
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-3">
                      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xs border border-line bg-panel">
                        {p.image && <Image src={p.image} alt="" fill sizes="40px" className="object-cover" />}
                      </div>
                      <div className="min-w-0">
                        <p className="line-clamp-1">{p.name}</p>
                        <p className="text-xs text-mist">{p.categorySlug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-gold">{formatTaka(p.minPrice)}</td>
                  <td className="px-3 py-2.5">
                    <span className={p.totalStock === 0 ? "text-bad" : p.totalStock <= 5 ? "text-gold" : ""}>
                      {p.totalStock}
                      {p.totalStock > 0 && p.totalStock <= 5 && (
                        <span className="ml-1 font-bangla text-xs">(কম!)</span>
                      )}
                    </span>
                  </td>
                  <td className="px-3 py-2.5" colSpan={2}>
                    <ProductRowActions id={p.id} slug={p.slug} isPublished={p.isPublished} name={p.name} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
