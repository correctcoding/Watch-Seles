// Product reviews section (server): verified-purchase reviews + submit form.
// Reviews come ONLY from delivered orders — no fake reviews, ever.
import { Star } from "lucide-react";
import { getProductReviews } from "@/services/reviews";
import { formatDhaka } from "@/lib/dates";
import ReviewForm from "./ReviewForm";

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${rating}/৫ রেটিং`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`h-3.5 w-3.5 ${n <= rating ? "fill-gold text-gold" : "text-line"}`}
          aria-hidden
        />
      ))}
    </span>
  );
}

export default async function ProductReviews({ productId }: { productId: string }) {
  const { reviews, average, count } = await getProductReviews(productId);

  return (
    <section className="mt-14" id="reviews">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-xl">
          Reviews <span className="text-gold italic">({count})</span>
        </h2>
        {count > 0 && (
          <p className="font-bangla text-sm text-mist">
            গড় রেটিং: <span className="text-gold">{average}</span>/৫
          </p>
        )}
      </div>
      <div className="gold-line mt-3 w-16" aria-hidden />
      <p className="mt-3 font-bangla text-xs text-mist">
        শুধু যাঁরা এই পণ্যটি কিনে ডেলিভারি পেয়েছেন, তাঁরাই রিভিউ দিতে পারেন —
        তাই এখানে সব রিভিউ যাচাইকৃত ক্রেতার।
      </p>

      {reviews.length === 0 ? (
        <p className="mt-5 font-bangla text-sm text-mist">
          এই পণ্যের এখনও কোনো রিভিউ নেই।
        </p>
      ) : (
        <ul className="mt-5 space-y-4">
          {reviews.map((r, i) => (
            <li key={i} className="rounded-xs border border-line bg-coal p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-bangla text-sm font-semibold">{r.displayName}</span>
                  <span className="rounded-xs border border-ok/40 px-1.5 py-0.5 font-bangla text-[10px] text-ok">
                    যাচাইকৃত ক্রেতা
                  </span>
                </div>
                <Stars rating={r.rating} />
              </div>
              <p className="mt-2 font-bangla text-sm leading-relaxed text-ivory">{r.text}</p>
              <p className="mt-2 font-bangla text-xs text-mist">{formatDhaka(r.createdAt)}</p>
            </li>
          ))}
        </ul>
      )}

      <ReviewForm productId={productId} />
    </section>
  );
}
