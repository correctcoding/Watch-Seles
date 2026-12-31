// 404 page in the same black & gold style.
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="font-display text-7xl text-gold">404</p>
      <div className="gold-line my-6 w-24" aria-hidden />
      <h1 className="font-bangla text-xl">পেজটি খুঁজে পাওয়া যায়নি</h1>
      <p className="mt-3 font-bangla text-sm text-mist">
        লিংকটি ভুল হতে পারে, অথবা পণ্যটি আর নেই। নিচের বাটন থেকে শপে ফিরে যান।
      </p>
      <div className="mt-8 flex gap-4">
        <Link
          href="/"
          className="border border-line px-6 py-3 text-sm uppercase tracking-widest text-ivory hover:border-gold hover:text-gold"
        >
          Home
        </Link>
        <Link
          href="/shop"
          className="bg-gold px-6 py-3 text-sm font-medium uppercase tracking-widest text-ink hover:bg-gold-bright"
        >
          Shop
        </Link>
      </div>
    </div>
  );
}
