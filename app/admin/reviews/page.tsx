// Admin review moderation: all reviews, hide/show (audited).
import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminPage } from "@/lib/adminGuard";
import { listAllReviews } from "@/services/reviews";
import { formatDhaka } from "@/lib/dates";
import ReviewRowActions from "@/components/admin/ReviewRowActions";

export const metadata: Metadata = { title: "Reviews — Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  await requireAdminPage();
  const reviews = await listAllReviews();

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-2xl">Reviews</h1>
      <p className="mt-1 font-bangla text-xs text-mist">
        সব রিভিউ ডেলিভারি হওয়া অর্ডার থেকে যাচাই করা। আপত্তিকর হলে লুকাতে
        পারেন — মুছে যায় না, রেকর্ডে থাকে।
      </p>

      {reviews.length === 0 ? (
        <div className="mt-6 rounded-xs border border-line bg-coal p-10 text-center">
          <p className="font-bangla text-mist">এখনও কোনো রিভিউ নেই।</p>
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {reviews.map((r) => (
            <li
              key={r.id}
              className={`rounded-xs border p-4 ${r.isHidden ? "border-line opacity-60" : "border-line bg-coal"}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bangla text-sm">
                  <span className="font-semibold">{r.displayName}</span>
                  <span className="mx-2 text-gold">{"★".repeat(r.rating)}</span>
                  <span className="text-xs text-mist">{r.orderNumber}</span>
                </div>
                <ReviewRowActions reviewId={r.id} isHidden={r.isHidden} />
              </div>
              <p className="mt-2 font-bangla text-sm text-mist">{r.text}</p>
              <p className="mt-2 font-bangla text-xs text-mist">
                {r.productSlug ? (
                  <Link href={`/product/${r.productSlug}`} className="text-gold hover:underline">
                    {r.productName}
                  </Link>
                ) : (
                  r.productName
                )}
                {" · "}
                {formatDhaka(r.createdAt)}
                {r.isHidden && <span className="ml-2 text-bad">লুকানো</span>}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
