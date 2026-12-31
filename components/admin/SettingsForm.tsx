"use client";
// Store settings form. Password re-entry is required on save.
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateSettingsAction } from "@/actions/admin";

interface Channel {
  enabled: boolean;
  number: string;
  accountType: "personal" | "agent" | "merchant";
  instructionsBn: string;
}

export interface SettingsFormValues {
  bkash: Channel;
  nagad: Channel;
  deliveryChargeInsideDhaka: number;
  deliveryChargeOutsideDhaka: number;
  whatsappNumber: string;
  phoneNumber: string;
  address: string;
  facebookUrl: string;
}

const input =
  "w-full rounded-xs border border-line bg-raised px-3 py-2 font-bangla text-sm placeholder:text-mist focus:border-gold focus:outline-none";
const label = "flex flex-col gap-1 font-bangla text-xs text-mist";

export default function SettingsForm({ initial }: { initial: SettingsFormValues }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState<SettingsFormValues>(initial);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  function setChannel(key: "bkash" | "nagad", patch: Partial<Channel>) {
    setForm((f) => ({ ...f, [key]: { ...f[key], ...patch } }));
  }

  function submit() {
    setError("");
    setSaved(false);
    startTransition(async () => {
      const res = await updateSettingsAction({ ...form, currentPassword: password });
      if (!res.ok) setError(res.error);
      else {
        setSaved(true);
        setPassword("");
        router.refresh();
      }
    });
  }

  const channelBox = (key: "bkash" | "nagad", title: string) => {
    const c = form[key];
    return (
      <div className="rounded-xs border border-line bg-coal p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gold">{title}</h2>
          <label className="flex items-center gap-2 font-bangla text-sm">
            <input type="checkbox" checked={c.enabled} onChange={(e) => setChannel(key, { enabled: e.target.checked })} className="accent-gold" />
            চালু
          </label>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className={label}>
            নম্বর
            <input type="text" value={c.number} onChange={(e) => setChannel(key, { number: e.target.value.trim() })} placeholder="01XXXXXXXXX" className={input} />
          </label>
          <label className={label}>
            অ্যাকাউন্টের ধরন
            <select value={c.accountType} onChange={(e) => setChannel(key, { accountType: e.target.value as Channel["accountType"] })} className={input}>
              <option value="personal">Personal</option>
              <option value="agent">Agent</option>
              <option value="merchant">Merchant</option>
            </select>
          </label>
        </div>
        <label className={`${label} mt-3`}>
          নির্দেশনা (চেকআউটে দেখা যাবে)
          <textarea rows={2} value={c.instructionsBn} onChange={(e) => setChannel(key, { instructionsBn: e.target.value })} className={input} />
        </label>
      </div>
    );
  };

  return (
    <div className="mt-5 space-y-4">
      {channelBox("bkash", "bKash")}
      {channelBox("nagad", "Nagad")}

      <div className="rounded-xs border border-line bg-coal p-4">
        <h2 className="font-bangla text-sm font-semibold">ডেলিভারি চার্জ</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className={label}>
            ঢাকার ভিতরে (৳)
            <input type="number" min={0} value={form.deliveryChargeInsideDhaka} onChange={(e) => setForm({ ...form, deliveryChargeInsideDhaka: Number(e.target.value) })} className={input} />
          </label>
          <label className={label}>
            ঢাকার বাইরে (৳)
            <input type="number" min={0} value={form.deliveryChargeOutsideDhaka} onChange={(e) => setForm({ ...form, deliveryChargeOutsideDhaka: Number(e.target.value) })} className={input} />
          </label>
        </div>
      </div>

      <div className="rounded-xs border border-line bg-coal p-4">
        <h2 className="font-bangla text-sm font-semibold">যোগাযোগ</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className={label}>
            WhatsApp নম্বর
            <input type="text" value={form.whatsappNumber} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value.trim() })} placeholder="01XXXXXXXXX" className={input} />
          </label>
          <label className={label}>
            ফোন নম্বর (স্লিপ/ইনভয়েসে ছাপা হবে)
            <input type="text" value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value.trim() })} className={input} />
          </label>
          <label className={`${label} sm:col-span-2`}>
            ঠিকানা
            <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={input} />
          </label>
          <label className={`${label} sm:col-span-2`}>
            Facebook পেজ লিংক
            <input type="text" value={form.facebookUrl} onChange={(e) => setForm({ ...form, facebookUrl: e.target.value.trim() })} className={input} />
          </label>
        </div>
      </div>

      <div className="rounded-xs border border-gold/40 bg-gold/5 p-4">
        <label className={label}>
          নিরাপত্তার জন্য আপনার পাসওয়ার্ড দিন
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" className={input} />
        </label>
        <button type="button" disabled={pending || !password} onClick={submit} className="mt-3 bg-gold px-6 py-2.5 font-bangla text-sm font-medium text-ink hover:bg-gold-bright disabled:opacity-50">
          {pending ? "সেভ হচ্ছে…" : "Save settings"}
        </button>
        {error && <p className="mt-2 font-bangla text-sm text-bad" role="alert">{error}</p>}
        {saved && <p className="mt-2 font-bangla text-sm text-ok" role="status">সেটিংস সেভ হয়েছে।</p>}
      </div>
    </div>
  );
}
