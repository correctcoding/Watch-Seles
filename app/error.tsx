"use client";
// Friendly error page. Never shows stack traces to visitors.

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <h1 className="font-bangla text-xl">কিছু একটা সমস্যা হয়েছে</h1>
      <p className="mt-3 font-bangla text-sm text-mist">
        দুঃখিত, পেজটি লোড করা যায়নি। আবার চেষ্টা করুন — সমস্যা থাকলে একটু পরে
        আসুন।
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 bg-gold px-6 py-3 text-sm font-medium uppercase tracking-widest text-ink hover:bg-gold-bright"
      >
        আবার চেষ্টা করুন
      </button>
    </div>
  );
}
