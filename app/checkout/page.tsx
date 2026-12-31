// Checkout page (server) — loads payment settings and renders the form.
// The numbers shown here are snapshots; each order records the exact
// number it was paid to.
import type { Metadata } from "next";
import CheckoutForm from "@/components/checkout/CheckoutForm";
import { getSettings } from "@/services/settings";

export const metadata: Metadata = { title: "Checkout" };
export const dynamic = "force-dynamic"; // always show current payment numbers

export default async function CheckoutPage() {
  const settings = await getSettings();

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl">Checkout</h1>
      <p className="mt-2 font-bangla text-sm text-mist">
        সব তথ্য ঠিকভাবে দিন — ভুল নম্বর বা ঠিকানায় ডেলিভারি সম্ভব হয় না।
      </p>
      <div className="gold-line mt-4 mb-8 w-24" aria-hidden />
      <CheckoutForm
        bkash={{
          enabled: settings.bkash.enabled && !!settings.bkash.number,
          number: settings.bkash.number,
          instructionsBn: settings.bkash.instructionsBn,
        }}
        nagad={{
          enabled: settings.nagad.enabled && !!settings.nagad.number,
          number: settings.nagad.number,
          instructionsBn: settings.nagad.instructionsBn,
        }}
        chargeInside={settings.deliveryChargeInsideDhaka}
        chargeOutside={settings.deliveryChargeOutsideDhaka}
      />
    </div>
  );
}
