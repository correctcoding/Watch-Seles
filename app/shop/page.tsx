// Shop page: filterable, searchable, paginated product grid.
// All state lives in the URL, so back/forward and sharing links work.
import type { Metadata } from "next";
import ShopFilters from "@/components/shop/ShopFilters";
import Pagination from "@/components/shop/Pagination";
import ProductCard from "@/components/product/ProductCard";
import { getCategory, queryProducts } from "@/lib/catalog";
import type { SortKey } from "@/types/catalog";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "পুরুষ ও নারীদের ঘড়ি, কাপল সেট এবং স্মার্টওয়াচ — ক্যাশ অন ডেলিভারিতে অর্ডার করুন।",
};

interface ShopPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const category = first(params.category);
  const q = first(params.q);
  const price = first(params.price);
  const sort = first(params.sort) as SortKey | undefined;
  const page = Number(first(params.page)) || 1;

  const result = await queryProducts({ category, q, price, sort, page });
  const activeCategory = category ? await getCategory(category) : undefined;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl sm:text-4xl">
        {activeCategory ? activeCategory.nameEn : "Shop"}
      </h1>
      <p className="mt-2 font-bangla text-sm text-mist">
        {activeCategory?.nameBn ?? "সব ধরনের ঘড়ি একসাথে"} &middot;{" "}
        {result.total}টি পণ্য
      </p>
      <div className="gold-line mt-4 mb-8 w-24" aria-hidden />

      <ShopFilters category={category} q={q} price={price} sort={sort} />

      {result.items.length === 0 ? (
        <div className="py-20 text-center">
          <p className="font-bangla text-lg">কোনো পণ্য পাওয়া যায়নি</p>
          <p className="mt-2 font-bangla text-sm text-mist">
            অন্য কিছু লিখে খুঁজে দেখুন, অথবা ফিল্টার বদলে দেখুন।
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {result.items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      <Pagination
        page={result.page}
        totalPages={result.totalPages}
        searchParams={{ category, q, price, sort }}
      />
    </div>
  );
}
