"use client";
// Order admin controls: status change (with note + advance outcome),
// courier info and internal note. Calls server actions — rules live there.
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { OrderStatus } from "@/models/Order";
import { allowedNextStatuses, statusLabelsBn } from "@/services/orderStatus";
import {
  changeOrderStatusAction,
  setCourierAction,
  setAdminNoteAction,
} from "@/actions/admin";

interface Props {
  orderId: string;
  status: OrderStatus;
  courierName: string;
  trackingCode: string;
  adminNote: string;
}

const needsOutcome = (to: OrderStatus) => to === "cancelled" || to === "returned";

const buttonStyle: Partial<Record<OrderStatus, string>> = {
  confirmed: "bg-gold text-ink hover:bg-gold-bright",
  rejected: "border border-bad text-bad hover:bg-bad hover:text-ink",
  shipped: "bg-gold text-ink hover:bg-gold-bright",
  delivered: "bg-gold text-ink hover:bg-gold-bright",
};

export default function OrderAdminActions({ orderId, status, ...initial }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [outcomeFor, setOutcomeFor] = useState<OrderStatus | null>(null);
  const [outcome, setOutcome] = useState<"kept" | "refunded">("kept");
  const [courierName, setCourierName] = useState(initial.courierName);
  const [trackingCode, setTrackingCode] = useState(initial.trackingCode);
  const [adminNote, setAdminNote] = useState(initial.adminNote);
  const [saved, setSaved] = useState("");

  const nexts = allowedNextStatuses(status);

  function submitStatus(to: OrderStatus, advanceOutcome?: "kept" | "refunded") {
    setError("");
    setSaved("");
    startTransition(async () => {
      const res = await changeOrderStatusAction({
        orderId,
        to,
        note: note.trim() || undefined,
        advanceOutcome,
      });
      if (!res.ok) setError(res.error);
      else {
        setNote("");
        setOutcomeFor(null);
        router.refresh();
      }
    });
  }

  function onStatusClick(to: OrderStatus) {
    if (needsOutcome(to)) {
      setOutcomeFor(outcomeFor === to ? null : to);
      return;
    }
    submitStatus(to);
  }

  function save(action: () => Promise<{ ok: boolean; error?: string }>, label: string) {
    setError("");
    setSaved("");
    startTransition(async () => {
      const res = await action();
      if (!res.ok) setError(res.error ?? "সমস্যা হয়েছে");
      else {
        setSaved(label);
        router.refresh();
      }
    });
  }

  const inputCls =
    "rounded-xs border border-line bg-raised px-3 py-2 font-bangla text-sm placeholder:text-mist focus:border-gold focus:outline-none";

  return (
    <div className="mt-4 space-y-4">
      {nexts.length > 0 && (
        <div className="rounded-xs border border-line bg-coal p-4">
          <p className="font-bangla text-xs text-mist">স্ট্যাটাস পরিবর্তন</p>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="নোট (ঐচ্ছিক) — টাইমলাইনে দেখা যাবে"
            maxLength={300}
            className={`mt-2 w-full ${inputCls}`}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {nexts.map((to) => (
              <button
                key={to}
                type="button"
                disabled={pending}
                onClick={() => onStatusClick(to)}
                className={`rounded-xs px-4 py-2 font-bangla text-sm font-medium transition-colors disabled:opacity-50 ${
                  buttonStyle[to] ?? "border border-line text-mist hover:border-gold hover:text-gold"
                }`}
              >
                {statusLabelsBn[to]}
              </button>
            ))}
          </div>
          {outcomeFor && (
            <div className="mt-3 rounded-xs border border-gold/40 bg-gold/5 p-3 font-bangla text-sm">
              <p>অগ্রিম টাকার কী হবে?</p>
              <div className="mt-2 flex gap-4">
                {(["kept", "refunded"] as const).map((o) => (
                  <label key={o} className="flex items-center gap-1.5">
                    <input
                      type="radio"
                      name="advanceOutcome"
                      checked={outcome === o}
                      onChange={() => setOutcome(o)}
                      className="accent-gold"
                    />
                    {o === "kept" ? "রেখে দেওয়া হবে" : "ফেরত দেওয়া হবে"}
                  </label>
                ))}
              </div>
              <button
                type="button"
                disabled={pending}
                onClick={() => submitStatus(outcomeFor, outcome)}
                className="mt-3 rounded-xs bg-gold px-4 py-2 text-sm font-medium text-ink hover:bg-gold-bright disabled:opacity-50"
              >
                {statusLabelsBn[outcomeFor]} নিশ্চিত করুন
              </button>
            </div>
          )}
        </div>
      )}

      <div className="rounded-xs border border-line bg-coal p-4">
        <p className="font-bangla text-xs text-mist">কুরিয়ার তথ্য</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <input
            type="text"
            value={courierName}
            onChange={(e) => setCourierName(e.target.value)}
            placeholder="কুরিয়ারের নাম (যেমন: Steadfast)"
            maxLength={60}
            className={`flex-1 min-w-40 ${inputCls}`}
          />
          <input
            type="text"
            value={trackingCode}
            onChange={(e) => setTrackingCode(e.target.value)}
            placeholder="ট্র্যাকিং কোড"
            maxLength={60}
            className={`flex-1 min-w-40 ${inputCls}`}
          />
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              save(() => setCourierAction({ orderId, courierName, trackingCode }), "কুরিয়ার তথ্য সেভ হয়েছে")
            }
            className="rounded-xs border border-gold px-4 py-2 font-bangla text-sm text-gold hover:bg-gold hover:text-ink disabled:opacity-50"
          >
            Save
          </button>
        </div>
      </div>

      <div className="rounded-xs border border-line bg-coal p-4">
        <p className="font-bangla text-xs text-mist">ভিতরের নোট (ক্রেতা দেখবে না)</p>
        <textarea
          value={adminNote}
          onChange={(e) => setAdminNote(e.target.value)}
          rows={2}
          maxLength={1000}
          className={`mt-2 w-full ${inputCls}`}
        />
        <button
          type="button"
          disabled={pending}
          onClick={() => save(() => setAdminNoteAction({ orderId, adminNote }), "নোট সেভ হয়েছে")}
          className="mt-2 rounded-xs border border-gold px-4 py-2 font-bangla text-sm text-gold hover:bg-gold hover:text-ink disabled:opacity-50"
        >
          Save
        </button>
      </div>

      {error && <p className="font-bangla text-sm text-bad" role="alert">{error}</p>}
      {saved && <p className="font-bangla text-sm text-ok" role="status">{saved}</p>}
    </div>
  );
}
