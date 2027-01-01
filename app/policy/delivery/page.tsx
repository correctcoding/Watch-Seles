// Delivery policy page (Bangla). Charges come live from settings.
import type { Metadata } from "next";
import { getSettings } from "@/services/settings";
import { formatTaka } from "@/lib/format";

export const metadata: Metadata = {
  title: "Delivery Policy — ডেলিভারি নীতি",
  description: "সারা বাংলাদেশে ডেলিভারি — চার্জ, সময় ও শর্তাবলি।",
};
export const dynamic = "force-dynamic";

export default async function DeliveryPolicyPage() {
  const s = await getSettings();
  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-3xl">
        Delivery <span className="text-gold italic">Policy</span>
      </h1>
      <div className="gold-line mt-4 mb-8 w-24" aria-hidden />
      <div className="space-y-6 font-bangla text-sm leading-relaxed text-mist">
        <section>
          <h2 className="text-base font-semibold text-ivory">ডেলিভারি চার্জ</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>ঢাকার ভিতরে: {formatTaka(s.deliveryChargeInsideDhaka)}</li>
            <li>ঢাকার বাইরে: {formatTaka(s.deliveryChargeOutsideDhaka)}</li>
          </ul>
          <p className="mt-2">
            অর্ডার নিশ্চিত করতে ডেলিভারি চার্জটুকু অগ্রিম বিকাশ/নগদে পাঠাতে হয়।
            বাকি টাকা পণ্য হাতে পেয়ে দেবেন (COD), যদি পণ্যে COD চালু থাকে।
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-ivory">ডেলিভারির সময়</h2>
          <p className="mt-2">
            [ডেলিভারির সময় এখানে লিখুন — যেমন: ঢাকার ভিতরে ১-২ দিন, ঢাকার
            বাইরে ২-৪ দিন। এটা একটা placeholder, আসল সময় মালিক ঠিক করবেন।]
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-ivory">যেভাবে পাবেন</h2>
          <p className="mt-2">
            অর্ডার কনফার্ম হওয়ার পর কুরিয়ারে পাঠানো হয়। পাঠানোর পর অর্ডার
            ট্র্যাক পেজে কুরিয়ারের তথ্য দেখা যায়। পণ্য হাতে পেয়ে, দেখে, তারপর
            টাকা দেবেন।
          </p>
        </section>
      </div>
    </div>
  );
}
