// Shop filters: category chips (links) + a GET form for search, price, sort.
// Plain links and form submits — works even on phones with slow/failed JS.
import Link from "next/link";
import { Search } from "lucide-react";
import { getCategories } from "@/lib/catalog";

interface ShopFiltersProps {
  category?: string;
  q?: string;
  price?: string;
  sort?: string;
}

const priceOptions = [
  { value: "", label: "সব দাম" },
  { value: "0-1000", label: "\u09F3১,০০০ এর নিচে" },
  { value: "1000-2000", label: "\u09F3১,০০০ \u2013 \u09F3২,০০০" },
  { value: "2000-", label: "\u09F3২,০০০ এর উপরে" },
];

const sortOptions = [
  { value: "new", label: "নতুন আগে" },
  { value: "price-asc", label: "দাম: কম থেকে বেশি" },
  { value: "price-desc", label: "দাম: বেশি থেকে কম" },
];

export default async function ShopFilters({ category, q, price, sort }: ShopFiltersProps) {
  const categories = await getCategories();
  const chipBase =
    "whitespace-nowrap border px-4 py-1.5 text-sm transition-colors";

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1">
        <Link
          href="/shop"
          className={`${chipBase} ${!category ? "border-gold bg-gold text-ink" : "border-line text-mist hover:border-gold hover:text-gold"}`}
        >
          All
        </Link>
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/shop?category=${c.slug}`}
            className={`${chipBase} ${category === c.slug ? "border-gold bg-gold text-ink" : "border-line text-mist hover:border-gold hover:text-gold"}`}
          >
            {c.nameEn}
          </Link>
        ))}
      </div>

      <form
        method="GET"
        action="/shop"
        className="grid grid-cols-2 gap-3 md:grid-cols-[1fr_auto_auto_auto]"
      >
        {category && <input type="hidden" name="category" value={category} />}
        <div className="relative col-span-2 md:col-span-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mist"
            aria-hidden
          />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="ঘড়ি খুঁজুন..."
            className="w-full rounded-xs border border-line bg-raised py-2.5 pl-9 pr-3 font-bangla text-sm placeholder:text-mist focus:border-gold focus:outline-none"
          />
        </div>
        <select
          name="price"
          defaultValue={price ?? ""}
          aria-label="দাম ফিল্টার"
          className="rounded-xs border border-line bg-raised px-3 py-2.5 font-bangla text-sm text-ivory focus:border-gold focus:outline-none"
        >
          {priceOptions.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <select
          name="sort"
          defaultValue={sort ?? "new"}
          aria-label="সাজান"
          className="rounded-xs border border-line bg-raised px-3 py-2.5 font-bangla text-sm text-ivory focus:border-gold focus:outline-none"
        >
          {sortOptions.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <button
          type="submit"
          className="col-span-2 bg-gold px-6 py-2.5 text-sm font-medium uppercase tracking-widest text-ink transition-colors hover:bg-gold-bright md:col-span-1"
        >
          Apply
        </button>
      </form>
    </div>
  );
}
