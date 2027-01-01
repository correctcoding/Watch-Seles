// Return / refund policy page (Bangla) — placeholders clearly marked.
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Return Policy — রিটার্ন নীতি",
  description: "পণ্য ফেরত ও টাকা ফেরতের নিয়ম।",
};

export default function ReturnPolicyPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-3xl">
        Return <span className="text-gold italic">Policy</span>
      </h1>
      <div className="gold-line mt-4 mb-8 w-24" aria-hidden />
      <div className="space-y-6 font-bangla text-sm leading-relaxed text-mist">
        <section>
          <h2 className="text-base font-semibold text-ivory">কখন ফেরত নেওয়া হয়</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>ভুল পণ্য গেলে (যা অর্ডার করেননি)</li>
            <li>পণ্য ভাঙা/নষ্ট অবস্থায় পৌঁছালে</li>
            <li>[অন্য কোন কোন ক্ষেত্রে ফেরত নেবেন তা মালিক এখানে লিখবেন]</li>
          </ul>
        </section>
        <section>
          <h2 className="text-base font-semibold text-ivory">কত দিনের মধ্যে</h2>
          <p className="mt-2">
            [রিটার্নের সময়সীমা এখানে লিখুন — যেমন: ডেলিভারির ৩ দিনের মধ্যে
            জানাতে হবে। এটা placeholder — আসল নিয়ম মালিক ঠিক করবেন।]
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-ivory">কীভাবে জানাবেন</h2>
          <p className="mt-2">
            সমস্যা হলে ডেলিভারির ছবি/ভিডিওসহ আমাদের WhatsApp বা Facebook পেজে
            মেসেজ করুন। অর্ডার নম্বরটি সাথে দিন — দ্রুত সমাধান হবে।
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-ivory">অগ্রিম টাকার কী হবে</h2>
          <p className="mt-2">
            যৌক্তিক কারণে ফেরতের ক্ষেত্রে অগ্রিম পাঠানো টাকা ফেরত দেওয়া হয়।
            প্রতিটি ফেরতের সিদ্ধান্ত আমাদের রেকর্ডে লেখা থাকে।
          </p>
        </section>
      </div>
    </div>
  );
}
