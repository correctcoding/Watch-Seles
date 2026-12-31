// Product card for grids: photo on a clean dark panel, name, price, stock.
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/catalog";
import { priceLabel, totalStock } from "@/lib/format";
import { getCategory } from "@/lib/catalog";

export default function ProductCard({ product }: { product: Product }) {
  const outOfStock = totalStock(product) === 0;
  const category = getCategory(product.categorySlug);

  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-square overflow-hidden rounded-xs border border-line bg-panel transition-colors group-hover:border-gold/60">
        <Image
          src={product.images[0].src}
          alt={product.images[0].alt}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        {product.isNew && !outOfStock && (
          <span className="absolute left-2 top-2 bg-gold px-2 py-0.5 text-[10px] font-medium uppercase tracking-widest text-ink">
            New
          </span>
        )}
        {outOfStock && (
          <span className="absolute left-2 top-2 bg-ink/80 px-2 py-0.5 font-bangla text-[11px] text-bad">
            স্টক শেষ
          </span>
        )}
      </div>
      <div className="mt-3">
        <h3 className="line-clamp-1 text-sm text-ivory transition-colors group-hover:text-gold">
          {product.name}
        </h3>
        <p className="mt-0.5 font-bangla text-xs text-mist">
          {category?.nameBn}
        </p>
        <p className="mt-1 text-sm font-medium text-gold">
          {priceLabel(product)}
        </p>
      </div>
    </Link>
  );
}
