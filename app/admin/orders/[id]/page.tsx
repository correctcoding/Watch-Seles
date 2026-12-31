// Admin order detail: payment verification, status timeline, one-click
// next steps, courier info, note, call/WhatsApp buttons, print links.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Phone, MessageCircle, Printer } from "lucide-react";
import { requireAdminPage } from "@/lib/adminGuard";
import { getAdminOrder } from "@/services/adminOrders";
import { statusLabelsBn } from "@/services/orderStatus";
import { formatTaka } from "@/lib/format";
import { formatDhaka } from "@/lib/dates";
import OrderAdminActions from "@/components/admin/OrderAdminActions";

export const metadata: Metadata = { title: "Order — Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminOrderDetailPage({ params }: PageProps) {
  await requireAdminPage();
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/i.test(id)) notFound();
  const order = await getAdminOrder(id);
  if (!order) notFound();

  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl tracking-wider text-gold">{order.orderNumber}</h1>
          <p className="font-bangla text-xs text-mist">{formatDhaka(order.createdAt)}</p>
        </div>
        <div className="flex gap-2">
          <a href={`tel:${order.customer.phone}`} className="inline-flex items-center gap-1.5 border border-line px-3 py-2 text-sm text-ivory hover:border-gold hover:text-gold">
            <Phone className="h-4 w-4" aria-hidden /> Call
          </a>
          <a href={`https://wa.me/88${order.customer.phone}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 border border-line px-3 py-2 text-sm text-ivory hover:border-gold hover:text-gold">
            <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp
          </a>
          <Link href={`/print/order/${id}/slip`} target="_blank" className="inline-flex items-center gap-1.5 border border-line px-3 py-2 text-sm text-ivory hover:border-gold hover:text-gold">
            <Printer className="h-4 w-4" aria-hidden /> স্লিপ
          </Link>
          <Link href={`/print/order/${id}/invoice`} target="_blank" className="inline-flex items-center gap-1.5 border border-line px-3 py-2 text-sm text-ivory hover:border-gold hover:text-gold">
            <Printer className="h-4 w-4" aria-hidden /> ইনভয়েস
          </Link>
        </div>
      </div>

      {/* Customer + address */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xs border border-line bg-coal p-4 font-bangla text-sm">
          <p className="text-xs text-mist">ক্রেতা</p>
          <p className="mt-1 font-semibold">{order.customer.name}</p>
          <p>{order.customer.phone}</p>
          <p className="mt-2 text-xs text-mist">ঠিকানা ({order.area === "inside_dhaka" ? "ঢাকার ভিতরে" : "ঢাকার বাইরে"})</p>
          <p className="mt-1 leading-relaxed">{order.address}</p>
        </div>

        {/* Payment box */}
        <div className="rounded-xs border border-gold/40 bg-gold/5 p-4 font-bangla text-sm">
          <p className="text-xs text-mist">অগ্রিম পেমেন্ট ({order.payment.method === "bkash" ? "bKash" : "Nagad"})</p>
          <dl className="mt-2 space-y-1">
            <div className="flex justify-between"><dt className="text-mist">পরিমাণ</dt><dd className="font-semibold text-gold">{formatTaka(order.advanceAmount ?? order.deliveryCharge)}</dd></div>
            <div className="flex justify-between"><dt className="text-mist">যে নম্বরে নেওয়া হয়েছে</dt><dd>{order.payment.accountNumberPaidTo}</dd></div>
            <div className="flex justify-between"><dt className="text-mist">প্রেরকের নম্বর</dt><dd>{order.payment.senderNumber}</dd></div>
            <div className="flex justify-between"><dt className="text-mist">TrxID</dt><dd className="font-semibold tracking-wider">{order.payment.trxId}</dd></div>
            <div className="flex justify-between"><dt className="text-mist">পেমেন্ট স্ট্যাটাস</dt><dd>{order.payment.status}</dd></div>
            {order.payment.advanceOutcome && (
              <div className="flex justify-between"><dt className="text-mist">অগ্রিমের সিদ্ধান্ত</dt><dd>{order.payment.advanceOutcome === "kept" ? "রাখা হয়েছে" : "ফেরত দেওয়া হয়েছে"}</dd></div>
            )}
          </dl>
          <p className="mt-3 border-t border-gold/30 pt-2 text-xs leading-relaxed text-gold">
            ⚠️ Verify চাপার আগে আসল bKash/Nagad অ্যাপ বা *247#/*167# স্টেটমেন্টে এই
            TrxID-তে টাকা আসা নিজে দেখে নিন। স্ক্রিনশট বিশ্বাস করবেন না।
          </p>
        </div>
      </div>

      {/* Items */}
      <div className="mt-4 rounded-xs border border-line">
        <ul className="divide-y divide-line">
          {order.items.map((item, i) => (
            <li key={i} className="flex items-center gap-3 px-4 py-3 text-sm">
              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xs border border-line bg-panel">
                {item.image && <Image src={item.image} alt="" fill sizes="40px" className="object-cover" />}
              </div>
              <span className="flex-1">{item.name} {item.color && `(${item.color})`} × {item.quantity}</span>
              <span>{formatTaka(item.unitPrice * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-1 border-t border-line px-4 py-3 font-bangla text-sm">
          <div className="flex justify-between"><dt className="text-mist">পণ্যের দাম</dt><dd>{formatTaka(order.subtotal)}</dd></div>
          {order.discount > 0 && <div className="flex justify-between text-ok"><dt>ডিসকাউন্ট {order.couponCode && `(${order.couponCode})`}</dt><dd>−{formatTaka(order.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-mist">ডেলিভারি চার্জ</dt><dd>{formatTaka(order.deliveryCharge)}</dd></div>
          <div className="flex justify-between font-semibold text-gold"><dt>কুরিয়ারে কালেক্ট (COD)</dt><dd>{formatTaka(order.codAmount)}</dd></div>
        </dl>
      </div>

      {/* Timeline */}
      <div className="mt-4 rounded-xs border border-line bg-coal p-4">
        <p className="font-bangla text-xs text-mist">টাইমলাইন</p>
        <ol className="mt-3 space-y-0 border-l border-line pl-5">
          {order.statusHistory.map((entry, i) => (
            <li key={i} className="relative pb-4">
              <span className="absolute -left-[26px] top-1 h-2.5 w-2.5 rounded-full bg-gold" aria-hidden />
              <p className="font-bangla text-sm">{statusLabelsBn[entry.status]}{entry.note && <span className="text-mist"> — {entry.note}</span>}</p>
              <p className="font-bangla text-xs text-mist">{formatDhaka(entry.at)}</p>
            </li>
          ))}
        </ol>
      </div>

      <OrderAdminActions
        orderId={id}
        status={order.status}
        courierName={order.courierName ?? ""}
        trackingCode={order.trackingCode ?? ""}
        adminNote={order.adminNote ?? ""}
      />
    </div>
  );
}
