// Home page: hero, categories, new arrivals, how to order, best sellers, story.
import Link from "next/link";
import Hero from "@/components/home/Hero";
import CategoryGrid from "@/components/home/CategoryGrid";
import HowToOrder from "@/components/home/HowToOrder";
import BrandStory from "@/components/home/BrandStory";
import SectionHeading from "@/components/ui/SectionHeading";
import ProductCard from "@/components/product/ProductCard";
import FadeUp from "@/components/motion/FadeUp";
import { getFeatured, getNewArrivals } from "@/lib/catalog";

function ViewAllLink({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="mt-8 inline-block border border-line px-6 py-2.5 text-sm uppercase tracking-widest text-mist transition-colors hover:border-gold hover:text-gold"
    >
      View All
    </Link>
  );
}

// Re-render at most every 5 minutes; admin edits also revalidate this page.
export const revalidate = 300;

export default async function HomePage() {
  const newArrivals = await getNewArrivals(4);
  const featured = await getFeatured(4);

  return (
    <>
      <Hero />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow="Categories"
          title="Shop by Category"
          subtitleBn="যে ধরনের ঘড়ি খুঁজছেন, সরাসরি সেখানে যান"
        />
        <CategoryGrid />
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow="Fresh"
          title="New Arrivals"
          subtitleBn="সবচেয়ে নতুন কালেকশন"
        />
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {newArrivals.map((p, i) => (
            <FadeUp key={p.id} delay={i * 0.06}>
              <ProductCard product={p} />
            </FadeUp>
          ))}
        </div>
        <ViewAllLink href="/shop" />
      </section>

      <section id="how-to-order" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow="Easy Ordering"
          title="How to Order"
          subtitleBn="মাত্র ৩টি ধাপে অর্ডার করুন"
        />
        <HowToOrder />
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow="Popular"
          title="Best Sellers"
          subtitleBn="ক্রেতাদের পছন্দের তালিকা থেকে"
        />
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {featured.map((p, i) => (
            <FadeUp key={p.id} delay={i * 0.06}>
              <ProductCard product={p} />
            </FadeUp>
          ))}
        </div>
        <ViewAllLink href="/shop" />
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <BrandStory />
      </section>
    </>
  );
}
