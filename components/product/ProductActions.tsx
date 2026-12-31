"use client";
// Variant picker + price + stock + action buttons.
// Order Now / Add to Cart are intentionally disabled until checkout ships
// in phase 2 — we never pretend ordering works when it does not.

import { useState } from "react";
import { MessageCircle, ShoppingBag, Zap } from "lucide-react";
import type { ProductVariant } from "@/types/catalog";
import { formatTaka } from "@/lib/format";

export default function ProductActions({ variants }: { variants: ProductVariant[] }) {
  const [selected, setSelected] = useState(variants[0]);
  const inStock = selected.stock > 0;

  return (
    <div>
      <p className="text-3xl font-medium text-gold">{formatTaka(selected.price)}</p>
      <p className={`mt-2 font-bangla text-sm ${inStock ? "text-ok" : "text-bad"}`}>
        {inStock ? `স্টকে আছে (${selected.stock}টি)` : "স্টক শেষ"}
      </p>

      {variants.length > 1 && (
        <div className="mt-5">
          <p className="font-bangla text-sm text-mist">কালার / ভ্যারিয়েন্ট</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {variants.map((v) => (
              <button
                key={v.sku}
                type="button"
                onClick={() => setSelected(v)}
                className={`border px-4 py-2 text-sm transition-colors ${
                  selected.sku === v.sku
                    ? "border-gold bg-gold text-ink"
                    : "border-line text-ivory hover:border-gold"
                }`}
              >
                {v.color}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          disabled
          className="flex items-center justify-center gap-2 bg-gold px-6 py-3.5 text-sm font-medium uppercase tracking-widest text-ink opacity-50"
          title="অর্ডার ব্যবস্থা শিগগির চালু হবে"
        >
          <Zap className="h-4 w-4" aria-hidden /> Order Now
        </button>
        <button
          type="button"
          disabled
          className="flex items-center justify-center gap-2 border border-line px-6 py-3.5 text-sm uppercase tracking-widest text-ivory opacity-50"
          title="কার্ট শিগগির চালু হবে"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden /> Add to Cart
        </button>
      </div>
      <p className="mt-2 font-bangla text-xs text-mist">
        অর্ডার ও কার্ট ব্যবস্থা শিগগির চালু হবে (ফেজ ২-এ তৈরি হচ্ছে)।
      </p>

      <button
        type="button"
        disabled
        className="mt-4 flex w-full items-center justify-center gap-2 border border-line px-6 py-3 font-bangla text-sm text-mist opacity-60"
        title="WhatsApp নম্বর যোগ করা হলে চালু হবে"
      >
        <MessageCircle className="h-4 w-4" aria-hidden />
        WhatsApp-এ অর্ডার করুন — [নম্বর যোগ করা হবে]
      </button>
    </div>
  );
}
