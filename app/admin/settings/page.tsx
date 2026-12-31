// Admin settings: payment numbers, delivery charges, contact info.
// Saving requires the admin password again; changes are audited.
import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/adminGuard";
import { getSettings } from "@/services/settings";
import SettingsForm, { type SettingsFormValues } from "@/components/admin/SettingsForm";

export const metadata: Metadata = { title: "Settings — Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireAdminPage();
  const s = await getSettings();
  const values: SettingsFormValues = {
    bkash: {
      enabled: s.bkash.enabled,
      number: s.bkash.number.replace(/X/gi, "") === s.bkash.number ? s.bkash.number : "",
      accountType: s.bkash.accountType,
      instructionsBn: s.bkash.instructionsBn,
    },
    nagad: {
      enabled: s.nagad.enabled,
      number: s.nagad.number.replace(/X/gi, "") === s.nagad.number ? s.nagad.number : "",
      accountType: s.nagad.accountType,
      instructionsBn: s.nagad.instructionsBn,
    },
    deliveryChargeInsideDhaka: s.deliveryChargeInsideDhaka,
    deliveryChargeOutsideDhaka: s.deliveryChargeOutsideDhaka,
    whatsappNumber: s.whatsappNumber,
    phoneNumber: s.phoneNumber,
    address: s.address,
    facebookUrl: s.facebookUrl,
  };

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-2xl">Settings</h1>
      <p className="mt-1 font-bangla text-xs text-mist">
        এখানে বদলালে সঙ্গে সঙ্গে চেকআউট পেজে কার্যকর হবে। সেভ করতে আপনার
        পাসওয়ার্ড আবার দিতে হবে — প্রতিটি পরিবর্তন অডিট লগে থাকে।
      </p>
      <SettingsForm initial={values} />
    </div>
  );
}
