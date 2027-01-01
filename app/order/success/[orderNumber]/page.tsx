// Order success page. Makes very clear that the order is NOT confirmed
// until the admin verifies the advance payment.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Clock } from "lucide-react";
import { getOrderByNumber } from "@/services/orders";
import { formatTaka } from "@/lib/format";
import { formatDhaka } from "@/lib/dates";
import PurchaseEvent from "@/components/analytics/PurchaseEvent";

export const metadata: Metadata = { title: "Order Received" };
export const dynamic = "force-dynamic";

interface SuccessPageProps {
  params: Promise<{ orderNumber: string }>;
}

export default async function OrderSuccessPage({ params }: SuccessPageProps) {
  const { orderNumber } = await params;
  const order = await getOrderByNumber(orderNumber.toUpperCase());
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <PurchaseEvent
        value={order.subtotal - order.discount + order.deliveryCharge}
        orderNumber={order.orderNumber}
      />
      <div className="text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-ok" aria-hidden />
        <h1 className="mt-4 font-display text-3xl">Order Received</h1>
        <p className="mt-2 font-bangla text-sm text-mist">
          {formatDhaka(order.createdAt)}
        </p>
        <p className="mt-4 inline-block border border-gold px-6 py-2 text-lg tracking-widest text-gold">
          {order.orderNumber}
        </p>
        <p className="mt-2 font-bangla text-xs text-mist">
          এই অর্ডার নম্বরটি সংরক্ষণ করুন — অর্ডার ট্র্যাক করতে লাগবে।
        </p>
      </div>

      {order.status === "payment_review" && (
        <div className="mt-8 flex gap-3 rounded-xs border border-gold/40 bg-gold/5 p-4">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden />
          <p className="font-bangla text-sm leading-relaxed">
            <strong>আপনার অর্ডার এখনো কনফার্ম হয়নি।</strong> আমরা আপনার পাঠানো
            ডেলিভারি চার্জের পেমেন্ট যাচাই করছি। যাচাই শেষ হলেই অর্ডার কনফার্ম হবে।
            কোনো সমস্যা থাকলে আমরা আপনার নম্বরে ফোন করব।
          </p>
        </div>
      )}

      <div className="mt-8 rounded-xs border border-line">
        <ul className="divide-y divide-line">
          {order.items.map((item, i) => (
            <li key={i} className="flex justify-between gap-3 px-4 py-3 font-bangla text-sm">
              <span>
                {item.name} {item.color && `(${item.color})`} &times; {item.quantity}
              </span>
              <span className="shrink-0">{formatTaka(item.unitPrice * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-1.5 border-t border-line px-4 py-3 font-bangla text-sm">
          <div className="flex justify-between"><dt className="text-mist">পণ্যের দাম</dt><dd>{formatTaka(order.subtotal)}</dd></div>
          {order.discount > 0 && (
            <div className="flex justify-between text-ok"><dt>ডিসকাউন্ট</dt><dd>&minus;{formatTaka(order.discount)}</dd></div>
          )}
          <div className="flex justify-between">
            <dt className="text-mist">ডেলিভারি চার্জ</dt>
            <dd>{formatTaka(order.deliveryCharge)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-mist">
              অগ্রিম পাঠিয়েছেন ({order.paymentMethod === "bkash" ? "bKash" : "Nagad"})
            </dt>
            <dd>{formatTaka(order.advanceAmount)}</dd>
          </div>
          <div className="flex justify-between font-semibold text-gold">
            <dt>ডেলিভারিতে ক্যাশে দেবেন</dt>
            <dd>{order.codAmount === 0 ? "৳0 (পুরো টাকা অগ্রিম)" : formatTaka(order.codAmount)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3">
        <Link href="/track-order" className="border border-line py-3 text-center font-bangla text-sm text-ivory hover:border-gold hover:text-gold">
          অর্ডার ট্র্যাক করুন
        </Link>
        <Link href="/shop" className="bg-gold py-3 text-center text-sm font-medium uppercase tracking-widest text-ink hover:bg-gold-bright">
          Shop More
        </Link>
      </div>
    </div>
  );
}
