// Order tracking by order number + phone number.
import type { Metadata } from "next";
import TrackOrderForm from "@/components/track/TrackOrderForm";

export const metadata: Metadata = {
  title: "Track Order",
  description: "অর্ডার নম্বর ও ফোন নম্বর দিয়ে আপনার অর্ডারের অবস্থা দেখুন।",
};

export default function TrackOrderPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl">Track Order</h1>
      <p className="mt-2 font-bangla text-sm text-mist">
        অর্ডার নম্বর (যেমন SC-AB12-CD34) এবং যে ফোন নম্বরে অর্ডার করেছিলেন,
        দুটোই লিখুন।
      </p>
      <div className="gold-line mt-4 mb-8 w-24" aria-hidden />
      <TrackOrderForm />
    </div>
  );
}
