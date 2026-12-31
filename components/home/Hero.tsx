// Home hero: staggered text reveal on the left, hero image on the right.
import Image from "next/image";
import Link from "next/link";
import FadeUp from "@/components/motion/FadeUp";

export default function Hero() {
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-10 sm:px-6 md:grid-cols-2 md:pt-16">
      <div>
        <FadeUp>
          <p className="text-xs uppercase tracking-[0.35em] text-gold">
            Subhanallah Collection ilmika
          </p>
        </FadeUp>
        <FadeUp delay={0.1}>
          <h1 className="mt-4 font-display text-4xl leading-tight sm:text-5xl lg:text-6xl">
            Time, <span className="text-gold italic">Elegantly</span> Yours
          </h1>
        </FadeUp>
        <FadeUp delay={0.2}>
          <p className="mt-5 max-w-md font-bangla text-base leading-relaxed text-mist">
            পছন্দের ঘড়ি, সাশ্রয়ী দামে। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি —
            পণ্য হাতে পেয়ে টাকা দিন।
          </p>
        </FadeUp>
        <FadeUp delay={0.3}>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/shop"
              className="bg-gold px-7 py-3 text-sm font-medium uppercase tracking-widest text-ink transition-colors hover:bg-gold-bright"
            >
              Shop Now
            </Link>
            <a
              href="#how-to-order"
              className="border border-line px-7 py-3 text-sm uppercase tracking-widest text-ivory transition-colors hover:border-gold hover:text-gold"
            >
              How to Order
            </a>
          </div>
        </FadeUp>
      </div>

      <FadeUp delay={0.15} className="relative">
        <div className="relative aspect-[4/5] overflow-hidden rounded-xs border border-line sm:aspect-[5/4] md:aspect-[4/5]">
          <Image
            src="/demo/hero.jpg"
            alt="Luxury gold watch on a dark background"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
        <div className="gold-line mt-4" aria-hidden />
      </FadeUp>
    </section>
  );
}
