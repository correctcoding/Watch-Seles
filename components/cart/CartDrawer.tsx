"use client";
// Slide-in cart drawer. Light animation, respects reduced motion.

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { useCart } from "./CartProvider";
import { formatTaka } from "@/lib/format";

export default function CartDrawer() {
  const { items, subtotal, isOpen, closeCart, removeItem, setQuantity } = useCart();
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.button
            type="button"
            aria-label="কার্ট বন্ধ করুন"
            className="fixed inset-0 z-[60] bg-ink/70"
            onClick={closeCart}
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
          />
          <motion.aside
            className="fixed right-0 top-0 z-[70] flex h-dvh w-full max-w-sm flex-col border-l border-line bg-coal"
            role="dialog"
            aria-label="Shopping cart"
            initial={reduceMotion ? false : { x: "100%" }}
            animate={{ x: 0 }}
            exit={reduceMotion ? undefined : { x: "100%" }}
            transition={{ type: "tween", duration: 0.25, ease: "easeOut" }}
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-display text-lg">Your Cart</h2>
              <button type="button" onClick={closeCart} className="p-1 text-mist hover:text-ivory" aria-label="Close">
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                <p className="font-bangla text-mist">আপনার কার্ট খালি</p>
                <Link
                  href="/shop"
                  onClick={closeCart}
                  className="bg-gold px-6 py-2.5 text-sm font-medium uppercase tracking-widest text-ink"
                >
                  Shop Now
                </Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
                  {items.map((item) => (
                    <li key={item.sku} className="flex gap-3 py-4">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xs border border-line bg-panel">
                        {item.image && (
                          <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <Link href={`/product/${item.slug}`} onClick={closeCart} className="line-clamp-1 text-sm hover:text-gold">
                          {item.name}
                        </Link>
                        <p className="text-xs text-mist">{item.color}</p>
                        {item.codAvailable === false && (
                          <p className="font-bangla text-[10px] text-gold">পুরো দাম অগ্রিম পাঠাতে হবে</p>
                        )}
                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center border border-line">
                            <button type="button" className="p-1.5 text-mist hover:text-gold" onClick={() => setQuantity(item.sku, item.quantity - 1)} aria-label="কমান">
                              <Minus className="h-3.5 w-3.5" aria-hidden />
                            </button>
                            <span className="w-7 text-center text-sm">{item.quantity}</span>
                            <button type="button" className="p-1.5 text-mist hover:text-gold" onClick={() => setQuantity(item.sku, item.quantity + 1)} aria-label="বাড়ান">
                              <Plus className="h-3.5 w-3.5" aria-hidden />
                            </button>
                          </div>
                          <p className="text-sm text-gold">{formatTaka(item.price * item.quantity)}</p>
                        </div>
                      </div>
                      <button type="button" onClick={() => removeItem(item.sku)} className="self-start p-1 text-mist hover:text-bad" aria-label={`${item.name} বাদ দিন`}>
                        <Trash2 className="h-4 w-4" aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-line p-5">
                  <div className="flex justify-between font-bangla text-sm">
                    <span className="text-mist">পণ্যের মোট দাম</span>
                    <span className="text-gold">{formatTaka(subtotal)}</span>
                  </div>
                  <p className="mt-1 font-bangla text-xs text-mist">
                    ডেলিভারি চার্জ চেকআউটে যোগ হবে
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <Link href="/cart" onClick={closeCart} className="border border-line py-3 text-center text-sm uppercase tracking-widest text-ivory hover:border-gold hover:text-gold">
                      View Cart
                    </Link>
                    <Link href="/checkout" onClick={closeCart} className="bg-gold py-3 text-center text-sm font-medium uppercase tracking-widest text-ink hover:bg-gold-bright">
                      Checkout
                    </Link>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
