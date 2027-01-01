"use client";
// Review submit form: order number + phone prove the delivered purchase.
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { submitReviewAction } from "@/actions/account";

const inputClass =
  "w-full rounded-xs border border-line bg-raised px-3 py-2.5 font-bangla text-sm placeholder:text-mist focus:border-gold focus:outline-none";

export default function ReviewForm({ productId }: { productId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  function submit() {
    setError("");
    startTransition(async () => {
      const res = await submitReviewAction({
        productId,
        orderNumber: orderNumber.trim().toUpperCase(),
        phone: phone.trim(),
        rating,
        text,
      });
      if (!res.ok) setError(res.error);
      else {
        setDone(true);
        setOpen(false);
        router.refresh();
      }
    });
  }

  if (done)
    return (
      <p role="status" className="mt-6 font-bangla text-sm text-ok">
        ধন্যবাদ! আপনার রিভিউ যোগ হয়েছে।
      </p>
    );

  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-6 border border-gold px-5 py-2.5 font-bangla text-sm text-gold hover:bg-gold hover:text-ink"
      >
        রিভিউ লিখুন (ডেলিভারি পাওয়া ক্রেতা)
      </button>
    );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="mt-6 max-w-md space-y-3 rounded-xs border border-line bg-coal p-4"
    >
      <p className="font-bangla text-xs text-mist">
        যে অর্ডারে পণ্যটি কিনেছিলেন তার নম্বর ও ফোন নম্বর দিন — মিললে তবেই
        রিভিউ জমা হবে।
      </p>
      <input
        className={inputClass}
        placeholder="অর্ডার নম্বর (SC-XXXX-XXXX)"
        value={orderNumber}
        onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
        required
      />
      <input
        className={inputClass}
        placeholder="অর্ডারের ফোন নম্বর"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        required
        inputMode="numeric"
      />
      <div className="flex items-center gap-1" role="radiogroup" aria-label="রেটিং">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            aria-label={`${n} তারা`}
            onClick={() => setRating(n)}
            className="p-0.5"
          >
            <Star
              className={`h-6 w-6 ${n <= rating ? "fill-gold text-gold" : "text-line"}`}
              aria-hidden
            />
          </button>
        ))}
      </div>
      <textarea
        className={inputClass}
        placeholder="আপনার অভিজ্ঞতা লিখুন (কমপক্ষে ১০ অক্ষর)"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        required
        minLength={10}
        maxLength={1000}
      />
      {error && <p role="alert" className="font-bangla text-sm text-bad">{error}</p>}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="bg-gold px-5 py-2 font-bangla text-sm font-medium text-ink hover:bg-gold-bright disabled:opacity-50"
        >
          {pending ? "জমা হচ্ছে…" : "রিভিউ জমা দিন"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="px-3 py-2 font-bangla text-sm text-mist hover:text-ivory"
        >
          বাতিল
        </button>
      </div>
    </form>
  );
}
