"use client";
// Full-page cart list with quantity controls and checkout link.

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "./CartProvider";
import { formatTaka } from "@/lib/format";

export default function CartPageContent() {
  const { items, subtotal, removeItem, setQuantity } = useCart();

  if (items.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="font-bangla text-lg">আপনার কার্ট খালি</p>
        <p className="mt-2 font-bangla text-sm text-mist">
          পছন্দের ঘড়ি কার্টে যোগ করুন, তারপর চেকআউট করুন।
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block bg-gold px-8 py-3 text-sm font-medium uppercase tracking-widest text-ink hover:bg-gold-bright"
        >
          Shop Now
        </Link>
      </div>
    );
  }

  return (
    <div>
      <ul className="divide-y divide-line border-y border-line">
        {items.map((item) => (
          <li key={item.sku} className="flex gap-4 py-5">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xs border border-line bg-panel">
              {item.image && (
                <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <Link href={`/product/${item.slug}`} className="text-sm hover:text-gold sm:text-base">
                {item.name}
              </Link>
              <p className="text-xs text-mist">{item.color}</p>
              {item.codAvailable === false && (
                <p className="font-bangla text-xs text-gold">পুরো দাম অগ্রিম পাঠাতে হবে (COD নেই)</p>
              )}
              <p className="mt-1 text-sm text-gold">{formatTaka(item.price)}</p>
              <div className="mt-2 flex items-center gap-4">
                <div className="flex items-center border border-line">
                  <button type="button" className="p-2 text-mist hover:text-gold" onClick={() => setQuantity(item.sku, item.quantity - 1)} aria-label="কমান">
                    <Minus className="h-4 w-4" aria-hidden />
                  </button>
                  <span className="w-8 text-center text-sm">{item.quantity}</span>
                  <button type="button" className="p-2 text-mist hover:text-gold" onClick={() => setQuantity(item.sku, item.quantity + 1)} aria-label="বাড়ান">
                    <Plus className="h-4 w-4" aria-hidden />
                  </button>
                </div>
                <button type="button" onClick={() => removeItem(item.sku)} className="flex items-center gap-1 font-bangla text-xs text-mist hover:text-bad">
                  <Trash2 className="h-3.5 w-3.5" aria-hidden /> বাদ দিন
                </button>
              </div>
            </div>
            <p className="text-sm font-medium text-gold">
              {formatTaka(item.price * item.quantity)}
            </p>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-col items-end gap-2">
        <p className="font-bangla text-sm text-mist">
          পণ্যের মোট দাম:{" "}
          <span className="text-lg font-medium text-gold">{formatTaka(subtotal)}</span>
        </p>
        <p className="font-bangla text-xs text-mist">
          ডেলিভারি চার্জ ও ডিসকাউন্ট চেকআউটে হিসাব হবে
        </p>
        <Link
          href="/checkout"
          className="mt-3 bg-gold px-10 py-3.5 text-sm font-medium uppercase tracking-widest text-ink hover:bg-gold-bright"
        >
          Checkout
        </Link>
      </div>
    </div>
  );
}
