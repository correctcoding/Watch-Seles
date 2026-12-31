"use client";
// Variant picker + price + stock + real cart actions.
// "Order Now" adds the item and goes straight to checkout.

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle, ShoppingBag, Zap } from "lucide-react";
import type { Product } from "@/types/catalog";
import { formatTaka } from "@/lib/format";
import { useCart } from "@/components/cart/CartProvider";

interface ProductActionsProps {
  product: Product;
  whatsappNumber: string; // "" until the owner sets it in Settings
}

export default function ProductActions({ product, whatsappNumber }: ProductActionsProps) {
  const { variants } = product;
  const [selected, setSelected] = useState(variants[0]);
  const { addItem } = useCart();
  const router = useRouter();
  const inStock = selected.stock > 0;

  function cartItem() {
    return {
      productId: product.id,
      slug: product.slug,
      name: product.name,
      sku: selected.sku,
      color: selected.color,
      price: selected.price,
      image: product.images[0]?.src ?? "",
      maxStock: selected.stock,
      codAvailable: product.codAvailable,
    };
  }

  const whatsappHref = whatsappNumber
    ? `https://wa.me/88${whatsappNumber}?text=${encodeURIComponent(
        `আসসালামু আলাইকুম। আমি এই ঘড়িটি অর্ডার করতে চাই: ${product.name} (${selected.color})`,
      )}`
    : null;

  return (
    <div>
      <p className="text-3xl font-medium text-gold">{formatTaka(selected.price)}</p>
      <p className={`mt-2 font-bangla text-sm ${inStock ? "text-ok" : "text-bad"}`}>
        {inStock ? `স্টকে আছে (${selected.stock}টি)` : "স্টক শেষ"}
      </p>
      {product.codAvailable ? (
        <p className="mt-1 font-bangla text-xs text-ok">
          ✓ ক্যাশ অন ডেলিভারি — পণ্য হাতে পেয়ে দাম দিন (শুধু ডেলিভারি চার্জ অগ্রিম)
        </p>
      ) : (
        <p className="mt-1 font-bangla text-xs text-gold">
          এই পণ্যে ক্যাশ অন ডেলিভারি নেই — পুরো দাম অগ্রিম বিকাশ/নগদে পাঠাতে হবে
        </p>
      )}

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
          disabled={!inStock}
          onClick={() => {
            addItem(cartItem());
            router.push("/checkout");
          }}
          className="flex items-center justify-center gap-2 bg-gold px-6 py-3.5 text-sm font-medium uppercase tracking-widest text-ink transition-colors hover:bg-gold-bright disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Zap className="h-4 w-4" aria-hidden /> Order Now
        </button>
        <button
          type="button"
          disabled={!inStock}
          onClick={() => addItem(cartItem())}
          className="flex items-center justify-center gap-2 border border-line px-6 py-3.5 text-sm uppercase tracking-widest text-ivory transition-colors hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden /> Add to Cart
        </button>
      </div>
      {!inStock && (
        <p className="mt-2 font-bangla text-xs text-mist">
          এই ভ্যারিয়েন্টের স্টক শেষ — অন্য কালার দেখুন বা পরে আসুন।
        </p>
      )}

      {whatsappHref ? (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex w-full items-center justify-center gap-2 border border-line px-6 py-3 font-bangla text-sm text-ivory transition-colors hover:border-gold hover:text-gold"
        >
          <MessageCircle className="h-4 w-4" aria-hidden />
          WhatsApp-এ অর্ডার করুন
        </a>
      ) : (
        <button
          type="button"
          disabled
          className="mt-4 flex w-full items-center justify-center gap-2 border border-line px-6 py-3 font-bangla text-sm text-mist opacity-60"
          title="WhatsApp নম্বর সেটিংসে যোগ করা হলে চালু হবে"
        >
          <MessageCircle className="h-4 w-4" aria-hidden />
          WhatsApp-এ অর্ডার — [নম্বর যোগ করা হবে]
        </button>
      )}
    </div>
  );
}
