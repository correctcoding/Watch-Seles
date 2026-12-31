// "How to order" — three simple steps in Bangla, matching the COD +
// advance-delivery-charge flow this store uses.
import { ShoppingBag, Smartphone, Truck } from "lucide-react";
import FadeUp from "@/components/motion/FadeUp";

const steps = [
  {
    icon: ShoppingBag,
    titleBn: "১. পণ্য বাছাই করুন",
    textBn:
      "পছন্দের ঘড়ি বেছে নিয়ে \u201COrder Now\u201D চাপুন। নাম, ফোন নম্বর ও সম্পূর্ণ ঠিকানা লিখুন।",
  },
  {
    icon: Smartphone,
    titleBn: "২. ডেলিভারি চার্জ পাঠান",
    textBn:
      "শুধু ডেলিভারি চার্জ (ঢাকার ভিতরে ৳৭০, বাইরে ৳১৩০) বিকাশ/নগদে Send Money করে Transaction ID দিন।",
  },
  {
    icon: Truck,
    titleBn: "৩. হাতে পেয়ে টাকা দিন",
    textBn:
      "পেমেন্ট যাচাইয়ের পর অর্ডার কনফার্ম হবে। পণ্যের দাম দেবেন ডেলিভারির সময়, হাতে পেয়ে।",
  },
];

export default function HowToOrder() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {steps.map((step, i) => (
        <FadeUp key={step.titleBn} delay={i * 0.08}>
          <div className="h-full rounded-xs border border-line bg-coal p-6">
            <step.icon className="h-6 w-6 text-gold" aria-hidden />
            <h3 className="mt-4 font-bangla text-base font-semibold">
              {step.titleBn}
            </h3>
            <p className="mt-2 font-bangla text-sm leading-relaxed text-mist">
              {step.textBn}
            </p>
          </div>
        </FadeUp>
      ))}
    </div>
  );
}
