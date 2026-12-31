// Cart page — a bigger view of the same client-side cart.
import type { Metadata } from "next";
import CartPageContent from "@/components/cart/CartPageContent";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl">Your Cart</h1>
      <div className="gold-line mt-4 mb-8 w-24" aria-hidden />
      <CartPageContent />
    </div>
  );
}
