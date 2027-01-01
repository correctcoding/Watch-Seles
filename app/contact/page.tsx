// Contact page — numbers come live from settings; placeholders are visible.
import type { Metadata } from "next";
import { MessageCircle, Phone, MapPin } from "lucide-react";
import FacebookIcon from "@/components/ui/FacebookIcon";
import { getSettings } from "@/services/settings";

export const metadata: Metadata = {
  title: "Contact — যোগাযোগ",
  description: "Subhanallah Collection ilmika — WhatsApp, ফোন ও Facebook পেজ।",
};
export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const s = await getSettings();
  const fb = s.facebookUrl || "https://www.facebook.com/profile.php?id=61579042414783";

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-3xl">
        Contact <span className="text-gold italic">Us</span>
      </h1>
      <div className="gold-line mt-4 mb-8 w-24" aria-hidden />
      <div className="space-y-4">
        <a
          href={fb}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-xs border border-line bg-coal p-4 transition-colors hover:border-gold"
        >
          <FacebookIcon className="h-5 w-5 text-gold" />
          <div>
            <p className="text-sm font-semibold">Facebook Page</p>
            <p className="font-bangla text-xs text-mist">সবচেয়ে দ্রুত উত্তর এখানে পাবেন</p>
          </div>
        </a>
        {s.whatsappNumber ? (
          <a
            href={`https://wa.me/88${s.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xs border border-line bg-coal p-4 transition-colors hover:border-gold"
          >
            <MessageCircle className="h-5 w-5 text-gold" aria-hidden />
            <div>
              <p className="text-sm font-semibold">WhatsApp</p>
              <p className="font-bangla text-xs text-mist">{s.whatsappNumber}</p>
            </div>
          </a>
        ) : (
          <div className="flex items-center gap-3 rounded-xs border border-line bg-coal p-4 opacity-70">
            <MessageCircle className="h-5 w-5 text-mist" aria-hidden />
            <p className="font-bangla text-xs text-mist">
              [WhatsApp নম্বর এখনো দেওয়া হয়নি — অ্যাডমিন Settings থেকে দিন]
            </p>
          </div>
        )}
        {s.phoneNumber ? (
          <a
            href={`tel:${s.phoneNumber}`}
            className="flex items-center gap-3 rounded-xs border border-line bg-coal p-4 transition-colors hover:border-gold"
          >
            <Phone className="h-5 w-5 text-gold" aria-hidden />
            <div>
              <p className="text-sm font-semibold">Phone</p>
              <p className="font-bangla text-xs text-mist">{s.phoneNumber}</p>
            </div>
          </a>
        ) : (
          <div className="flex items-center gap-3 rounded-xs border border-line bg-coal p-4 opacity-70">
            <Phone className="h-5 w-5 text-mist" aria-hidden />
            <p className="font-bangla text-xs text-mist">
              [ফোন নম্বর এখনো দেওয়া হয়নি — অ্যাডমিন Settings থেকে দিন]
            </p>
          </div>
        )}
        <div className="flex items-center gap-3 rounded-xs border border-line bg-coal p-4">
          <MapPin className="h-5 w-5 text-gold" aria-hidden />
          <p className="font-bangla text-xs text-mist">
            {s.address || "[ঠিকানা এখনো দেওয়া হয়নি — অ্যাডমিন Settings থেকে দিন]"}
          </p>
        </div>
      </div>
    </div>
  );
}
