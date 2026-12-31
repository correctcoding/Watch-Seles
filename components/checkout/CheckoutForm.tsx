"use client";
// One short checkout form: customer info → area → coupon → totals →
// bKash/Nagad → TrxID → place order. Totals always come from the server.

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Loader2 } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { quoteAction, placeOrderAction } from "@/actions/checkout";
import type { OrderTotals } from "@/services/pricing";
import { formatTaka } from "@/lib/format";
import Link from "next/link";

interface Channel {
  enabled: boolean;
  number: string;
  instructionsBn: string;
}

interface CheckoutFormProps {
  bkash: Channel;
  nagad: Channel;
  chargeInside: number;
  chargeOutside: number;
}

const inputClass =
  "w-full rounded-xs border border-line bg-raised px-3 py-2.5 font-bangla text-sm placeholder:text-mist focus:border-gold focus:outline-none";

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          /* clipboard blocked — user can select manually */
        }
      }}
      className="inline-flex items-center gap-1 border border-gold px-3 py-1.5 font-bangla text-xs text-gold hover:bg-gold hover:text-ink"
    >
      {copied ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
      {copied ? "কপি হয়েছে" : "কপি করুন"}
    </button>
  );
}

export default function CheckoutForm({ bkash, nagad, chargeInside, chargeOutside }: CheckoutFormProps) {
  const { items, clear } = useCart();
  const router = useRouter();
  const idempotencyKey = useMemo(() => crypto.randomUUID(), []);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [area, setArea] = useState<"inside_dhaka" | "outside_dhaka">("inside_dhaka");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [couponMsg, setCouponMsg] = useState("");
  const [method, setMethod] = useState<"bkash" | "nagad">(bkash.enabled ? "bkash" : "nagad");
  const [senderNumber, setSenderNumber] = useState("");
  const [trxId, setTrxId] = useState("");
  const [totals, setTotals] = useState<OrderTotals | null>(null);
  const [error, setError] = useState("");
  const [quoting, startQuote] = useTransition();
  const [submitting, setSubmitting] = useState(false);

  const quoteItems = useMemo(
    () => items.map((i) => ({ productId: i.productId, sku: i.sku, quantity: i.quantity })),
    [items],
  );

  // Recompute totals on the SERVER whenever items, area or coupon change.
  useEffect(() => {
    if (quoteItems.length === 0) return;
    startQuote(async () => {
      const res = await quoteAction({ items: quoteItems, area, couponCode: appliedCoupon });
      if (res.ok) {
        setTotals(res.data);
        if (appliedCoupon) setCouponMsg(`কুপন "${appliedCoupon}" প্রয়োগ হয়েছে ✓`);
      } else {
        setTotals(null);
        if (appliedCoupon) {
          setCouponMsg(res.error);
          setAppliedCoupon("");
        } else {
          setError(res.error);
        }
      }
    });
  }, [quoteItems, area, appliedCoupon]);

  if (items.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="font-bangla">আপনার কার্ট খালি — আগে পণ্য বাছাই করুন।</p>
        <Link href="/shop" className="mt-5 inline-block bg-gold px-8 py-3 text-sm font-medium uppercase tracking-widest text-ink">
          Shop Now
        </Link>
      </div>
    );
  }

  const channel = method === "bkash" ? bkash : nagad;

  async function submit() {
    setError("");
    setSubmitting(true);
    const res = await placeOrderAction({
      name, phone, address, area,
      couponCode: appliedCoupon,
      paymentMethod: method,
      senderNumber, trxId, idempotencyKey,
      items: quoteItems,
    });
    if (res.ok) {
      clear();
      router.push(`/order/success/${res.data.orderNumber}`);
    } else {
      setError(res.error);
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
      className="space-y-8"
    >
      {/* 1. Customer info */}
      <section className="space-y-3">
        <h2 className="font-bangla text-base font-semibold text-gold">১. আপনার তথ্য</h2>
        <input className={inputClass} placeholder="আপনার নাম *" value={name} onChange={(e) => setName(e.target.value)} required minLength={3} />
        <input className={inputClass} placeholder="মোবাইল নম্বর (01XXXXXXXXX) *" value={phone} onChange={(e) => setPhone(e.target.value.trim())} required inputMode="numeric" pattern="01[3-9][0-9]{8}" title="সঠিক মোবাইল নম্বর দিন" />
        <textarea className={inputClass} placeholder="সম্পূর্ণ ঠিকানা: বাসা/হোল্ডিং, রোড, এলাকা, থানা, জেলা *" value={address} onChange={(e) => setAddress(e.target.value)} required minLength={10} rows={3} />
      </section>

      {/* 2. Delivery area */}
      <section>
        <h2 className="font-bangla text-base font-semibold text-gold">২. ডেলিভারি এলাকা</h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {([
            ["inside_dhaka", "ঢাকার ভিতরে", chargeInside],
            ["outside_dhaka", "ঢাকার বাইরে", chargeOutside],
          ] as const).map(([value, label, charge]) => (
            <label key={value} className={`cursor-pointer border px-4 py-3 text-center font-bangla text-sm ${area === value ? "border-gold bg-gold/10 text-gold" : "border-line text-ivory"}`}>
              <input type="radio" name="area" value={value} checked={area === value} onChange={() => setArea(value)} className="sr-only" />
              {label}
              <span className="block text-xs text-mist">চার্জ {formatTaka(charge)}</span>
            </label>
          ))}
        </div>
      </section>

      {/* 3. Coupon */}
      <section>
        <h2 className="font-bangla text-base font-semibold text-gold">৩. কুপন কোড (থাকলে)</h2>
        <div className="mt-3 flex gap-2">
          <input className={inputClass} placeholder="যেমন: DEMO10" value={couponInput} onChange={(e) => setCouponInput(e.target.value.toUpperCase())} />
          <button type="button" onClick={() => { setCouponMsg(""); setAppliedCoupon(couponInput.trim()); }} className="shrink-0 border border-gold px-5 font-bangla text-sm text-gold hover:bg-gold hover:text-ink">
            প্রয়োগ
          </button>
        </div>
        {couponMsg && <p className="mt-2 font-bangla text-xs text-mist">{couponMsg}</p>}
      </section>

      {/* 4. Totals */}
      <section className="rounded-xs border border-line bg-coal p-5 font-bangla text-sm">
        <h2 className="mb-3 text-base font-semibold text-gold">৪. হিসাব</h2>
        {quoting && <p className="text-xs text-mist">হিসাব হচ্ছে...</p>}
        {totals && (
          <dl className="space-y-2">
            <div className="flex justify-between"><dt className="text-mist">পণ্যের মোট দাম</dt><dd>{formatTaka(totals.subtotal)}</dd></div>
            {totals.discount > 0 && (
              <div className="flex justify-between text-ok"><dt>ডিসকাউন্ট</dt><dd>&minus;{formatTaka(totals.discount)}</dd></div>
            )}
            <div className="flex justify-between"><dt className="text-mist">ডেলিভারি চার্জ</dt><dd>{formatTaka(totals.deliveryCharge)}</dd></div>
            <div className="gold-line my-2" aria-hidden />
            <div className="flex justify-between font-semibold text-gold">
              <dt>{totals.codAmount === 0 ? "এখন পাঠাবেন (পুরো টাকা)" : "এখন পাঠাবেন (ডেলিভারি চার্জ)"}</dt>
              <dd>{formatTaka(totals.advanceAmount)}</dd>
            </div>
            <div className="flex justify-between font-semibold">
              <dt>ডেলিভারিতে দেবেন (ক্যাশ)</dt><dd>{formatTaka(totals.codAmount)}</dd>
            </div>
            {totals.codAmount === 0 && (
              <p className="pt-1 text-xs leading-relaxed text-gold">
                এই অর্ডারের পণ্যে ক্যাশ অন ডেলিভারি নেই, তাই পণ্যের দাম + ডেলিভারি
                চার্জ একসাথে অগ্রিম পাঠাতে হবে।
              </p>
            )}
          </dl>
        )}
      </section>

      {/* 5. Payment method */}
      <section>
        <h2 className="font-bangla text-base font-semibold text-gold">৫. ডেলিভারি চার্জ পাঠান</h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {bkash.enabled && (
            <label className={`cursor-pointer border px-4 py-3 text-center text-sm font-medium ${method === "bkash" ? "border-gold bg-gold/10 text-gold" : "border-line"}`}>
              <input type="radio" name="method" checked={method === "bkash"} onChange={() => setMethod("bkash")} className="sr-only" />
              bKash
            </label>
          )}
          {nagad.enabled && (
            <label className={`cursor-pointer border px-4 py-3 text-center text-sm font-medium ${method === "nagad" ? "border-gold bg-gold/10 text-gold" : "border-line"}`}>
              <input type="radio" name="method" checked={method === "nagad"} onChange={() => setMethod("nagad")} className="sr-only" />
              Nagad
            </label>
          )}
        </div>
        <div className="mt-4 rounded-xs border border-line bg-coal p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-lg font-semibold tracking-wider text-ivory">{channel.number}</p>
            <CopyButton text={channel.number} />
          </div>
          <p className="mt-2 font-bangla text-xs leading-relaxed text-mist">{channel.instructionsBn}</p>
          {totals && (
            <p className="mt-2 font-bangla text-xs text-gold">
              পাঠানোর পরিমাণ: {formatTaka(totals.advanceAmount)}
            </p>
          )}
        </div>
        <div className="mt-3 space-y-3">
          <input className={inputClass} placeholder="যে নম্বর থেকে টাকা পাঠিয়েছেন *" value={senderNumber} onChange={(e) => setSenderNumber(e.target.value.trim())} required inputMode="numeric" pattern="01[3-9][0-9]{8}" title="সঠিক মোবাইল নম্বর দিন" />
          <input className={inputClass} placeholder="Transaction ID (TrxID) *" value={trxId} onChange={(e) => setTrxId(e.target.value.trim())} required pattern="[A-Za-z0-9]{6,25}" title="SMS-এ পাওয়া TrxID লিখুন" />
        </div>
      </section>

      {error && (
        <p role="alert" className="border border-bad/40 bg-bad/10 px-4 py-3 font-bangla text-sm text-bad">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting || quoting || !totals}
        className="flex w-full items-center justify-center gap-2 bg-gold py-4 font-bangla text-base font-semibold text-ink transition-colors hover:bg-gold-bright disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {submitting ? "অর্ডার হচ্ছে..." : "অর্ডার করুন"}
      </button>
      <p className="font-bangla text-xs leading-relaxed text-mist">
        অর্ডার করার পর আমরা পেমেন্ট যাচাই করব। যাচাই শেষ হলে অর্ডার কনফার্ম হবে
        এবং ফোনে জানানো হবে। পণ্যের দাম ডেলিভারির সময় ক্যাশে দেবেন।
      </p>
    </form>
  );
}
