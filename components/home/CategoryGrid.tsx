// Category tiles linking into the shop with the category filter applied.
import Image from "next/image";
import Link from "next/link";
import { getCategories } from "@/lib/catalog";
import FadeUp from "@/components/motion/FadeUp";

export default async function CategoryGrid() {
  const categories = await getCategories();

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {categories.map((category, i) => (
        <FadeUp key={category.slug} delay={i * 0.06}>
          <Link
            href={`/shop?category=${category.slug}`}
            className="group block"
          >
            <div className="relative aspect-square overflow-hidden rounded-xs border border-line bg-panel transition-colors group-hover:border-gold/60">
              <Image
                src={category.image}
                alt={category.nameEn}
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover opacity-90 transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 to-transparent p-3 pt-10">
                <p className="text-sm font-medium text-ivory group-hover:text-gold">
                  {category.nameEn}
                </p>
                <p className="font-bangla text-xs text-mist">{category.nameBn}</p>
              </div>
            </div>
          </Link>
        </FadeUp>
      ))}
    </div>
  );
}
