"use client";
// Wishlist toggle on the product page. Needs a logged-in customer.
import { useState, useTransition } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { toggleWishlistAction } from "@/actions/account";

export default function WishlistButton({ productId }: { productId: string }) {
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState<boolean | null>(null);
  const [needLogin, setNeedLogin] = useState(false);

  function toggle() {
    setNeedLogin(false);
    startTransition(async () => {
      const res = await toggleWishlistAction(productId);
      if (!res.ok) setNeedLogin(true);
      else setSaved(res.saved);
    });
  }

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={saved === true}
        className="inline-flex items-center gap-2 font-bangla text-sm text-mist transition-colors hover:text-gold disabled:opacity-50"
      >
        <Heart
          className={`h-4 w-4 ${saved ? "fill-gold text-gold" : ""}`}
          aria-hidden
        />
        {saved === true
          ? "পছন্দের তালিকায় আছে"
          : saved === false
            ? "তালিকা থেকে বাদ দেওয়া হয়েছে"
            : "পছন্দের তালিকায় রাখুন"}
      </button>
      {needLogin && (
        <p className="mt-1 font-bangla text-xs text-mist">
          তালিকায় রাখতে{" "}
          <Link href="/admin/login" className="text-gold hover:underline">লগইন</Link>
          {" "}বা{" "}
          <Link href="/register" className="text-gold hover:underline">অ্যাকাউন্ট খুলুন</Link>
        </p>
      )}
    </div>
  );
}
