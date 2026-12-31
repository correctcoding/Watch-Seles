"use client";
// Tracking form + status timeline.

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { trackOrderAction } from "@/actions/checkout";
import type { SafeOrder } from "@/services/orders";
import { statusLabelsBn } from "@/services/orderStatus";
import { formatTaka } from "@/lib/format";
import { formatDhaka } from "@/lib/dates";

const inputClass =
  "w-full rounded-xs border border-line bg-raised px-3 py-2.5 font-bangla text-sm placeholder:text-mist focus:border-gold focus:outline-none";

export default function TrackOrderForm() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState<SafeOrder | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function submit() {
    setError("");
    setOrder(null);
    startTransition(async () => {
      const res = await trackOrderAction({
        orderNumber: orderNumber.trim().toUpperCase(),
        phone: phone.trim(),
      });
      if (res.ok) setOrder(res.data);
      else setError(res.error);
    });
  }

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="space-y-3"
      >
        <input className={inputClass} placeholder="অর্ডার নম্বর (SC-XXXX-XXXX)" value={orderNumber} onChange={(e) => setOrderNumber(e.target.value.toUpperCase())} required />
        <input className={inputClass} placeholder="ফোন নম্বর (01XXXXXXXXX)" value={phone} onChange={(e) => setPhone(e.target.value.trim())} required inputMode="numeric" pattern="01[3-9][0-9]{8}" />
        <button
          type="submit"
          disabled={pending}
          className="flex w-full items-center justify-center gap-2 bg-gold py-3 font-bangla text-sm font-semibold text-ink hover:bg-gold-bright disabled:opacity-50"
        >
          {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          অর্ডার খুঁজুন
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-4 border border-bad/40 bg-bad/10 px-4 py-3 font-bangla text-sm text-bad">
          {error}
        </p>
      )}

      {order && (
        <div className="mt-8">
          <div className="flex items-center justify-between">
            <p className="text-lg tracking-widest text-gold">{order.orderNumber}</p>
            <p className="font-bangla text-sm font-semibold">{statusLabelsBn[order.status]}</p>
          </div>

          <ol className="mt-5 space-y-0 border-l border-line pl-5">
            {order.statusHistory.map((entry, i) => (
              <li key={i} className="relative pb-5">
                <span className="absolute -left-[26px] top-1 h-2.5 w-2.5 rounded-full bg-gold" aria-hidden />
                <p className="font-bangla text-sm">{statusLabelsBn[entry.status]}</p>
                <p className="font-bangla text-xs text-mist">{formatDhaka(entry.at)}</p>
              </li>
            ))}
          </ol>

          {order.courierName && (
            <p className="mt-2 font-bangla text-sm text-mist">
              কুরিয়ার: {order.courierName}
              {order.trackingCode && ` — ট্র্যাকিং কোড: ${order.trackingCode}`}
            </p>
          )}

          <div className="mt-5 rounded-xs border border-line p-4 font-bangla text-sm">
            <ul className="space-y-1">
              {order.items.map((item, i) => (
                <li key={i} className="flex justify-between gap-2">
                  <span>{item.name} &times; {item.quantity}</span>
                  <span>{formatTaka(item.unitPrice * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="gold-line my-3" aria-hidden />
            <p className="flex justify-between font-semibold text-gold">
              <span>ডেলিভারিতে দেবেন</span>
              <span>
                {order.codAmount === 0 ? "৳0 — পুরো টাকা অগ্রিম পরিশোধিত" : formatTaka(order.codAmount)}
              </span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
