// Product details page: gallery, variants, specs, related products, reviews.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import ProductGallery from "@/components/product/ProductGallery";
import ProductActions from "@/components/product/ProductActions";
import ProductCard from "@/components/product/ProductCard";
import ProductReviews from "@/components/product/ProductReviews";
import WishlistButton from "@/components/product/WishlistButton";
import SectionHeading from "@/components/ui/SectionHeading";
import { getCategory, getProductBySlug, getRelated } from "@/lib/catalog";
import { getSettings } from "@/services/settings";

// Product pages refresh within a minute; admin edits revalidate immediately.
export const revalidate = 60;

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound(); // real 404 status before streaming starts
  return {
    title: product.name,
    description: product.descriptionBn.slice(0, 150),
    openGraph: {
      title: product.name,
      description: product.descriptionBn.slice(0, 150),
      images: [{ url: product.images[0].src }],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const category = await getCategory(product.categorySlug);
  const related = await getRelated(product, 4);
  const settings = await getSettings();

  // Structured data for Google (Product schema).
  const prices = product.variants.map((v) => v.price);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.descriptionBn.slice(0, 300),
    image: product.images.map((img) => img.src),
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "BDT",
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      availability: product.variants.some((v) => v.stock > 0)
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <nav className="mb-6 font-bangla text-xs text-mist" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-gold">Home</Link>
        <span className="mx-2">/</span>
        <Link href={`/shop?category=${product.categorySlug}`} className="hover:text-gold">
          {category?.nameEn}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ivory">{product.name}</span>
      </nav>

      <div className="grid gap-10 md:grid-cols-2">
        <ProductGallery images={product.images} />

        <div>
          <p className="font-bangla text-sm text-gold">{category?.nameBn}</p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl">{product.name}</h1>
          <div className="gold-line my-5 w-24" aria-hidden />

          <ProductActions
            product={product}
            whatsappNumber={settings.whatsappNumber}
          />
          <WishlistButton productId={product.id} />

          <div className="mt-8">
            <h2 className="font-bangla text-base font-semibold">বিবরণ</h2>
            <p className="mt-2 whitespace-pre-line font-bangla text-sm leading-relaxed text-mist">
              {product.descriptionBn}
            </p>
          </div>

          {product.specs.length > 0 && (
            <div className="mt-6">
              <h2 className="font-bangla text-base font-semibold">স্পেসিফিকেশন</h2>
              <dl className="mt-3 divide-y divide-line border border-line">
                {product.specs.map((spec) => (
                  <div key={spec.labelBn} className="grid grid-cols-2 px-4 py-2.5">
                    <dt className="font-bangla text-sm text-mist">{spec.labelBn}</dt>
                    <dd className="font-bangla text-sm">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      <ProductReviews productId={product.id} />

      {related.length > 0 && (
        <section className="mt-16">
          <SectionHeading
            eyebrow="More"
            title="Related Products"
            subtitleBn="একই ধরনের আরও ঘড়ি"
          />
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
