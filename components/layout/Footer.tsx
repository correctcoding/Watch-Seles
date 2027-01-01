// Site footer: brand blurb, shop links, contact placeholders, Facebook link.
// Phone/address are visible placeholders until the owner provides them.

import Link from "next/link";
import FacebookIcon from "@/components/ui/FacebookIcon";

const FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61579042414783";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-coal">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-display text-lg">
            Subhanallah <span className="text-gold italic">Collection</span>{" "}
            <span className="text-sm text-mist">ilmika</span>
          </p>
          <p className="mt-3 font-bangla text-sm leading-relaxed text-mist">
            পছন্দের ঘড়ি, সাশ্রয়ী দামে — সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।
            ডেলিভারি চার্জ অগ্রিম বিকাশ/নগদে, বাকি টাকা পণ্য হাতে পেয়ে।
          </p>
          <a
            href={FACEBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 border border-line px-4 py-2 text-sm text-ivory transition-colors hover:border-gold hover:text-gold"
          >
            <FacebookIcon className="h-4 w-4" />
            আমাদের Facebook পেজ
          </a>
        </div>

        <nav aria-label="Shop links">
          <h2 className="text-sm uppercase tracking-[0.2em] text-gold">Shop</h2>
          <ul className="mt-4 space-y-2 text-sm text-mist">
            <li><Link className="hover:text-gold" href="/shop">All Watches</Link></li>
            <li><Link className="hover:text-gold" href="/shop?category=mens">Men&apos;s Watches</Link></li>
            <li><Link className="hover:text-gold" href="/shop?category=womens">Women&apos;s Watches</Link></li>
            <li><Link className="hover:text-gold" href="/shop?category=couple">Couple Sets</Link></li>
            <li><Link className="hover:text-gold" href="/shop?category=smart">Smartwatches</Link></li>
          </ul>
        </nav>

        <div className="font-bangla text-sm text-mist">
          <h2 className="font-sans text-sm uppercase tracking-[0.2em] text-gold">
            Contact
          </h2>
          <ul className="mt-4 space-y-2">
            <li><Link className="hover:text-gold" href="/contact">যোগাযোগ</Link></li>
            <li><Link className="hover:text-gold" href="/policy/delivery">ডেলিভারি নীতি</Link></li>
            <li><Link className="hover:text-gold" href="/policy/return">রিটার্ন নীতি</Link></li>
            <li><Link className="hover:text-gold" href="/track-order">অর্ডার ট্র্যাক</Link></li>
            <li><Link className="hover:text-gold" href="/account">আমার অ্যাকাউন্ট</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <p className="mx-auto max-w-7xl px-4 py-4 text-center text-xs text-mist sm:px-6">
          &copy; {new Date().getFullYear()} Subhanallah Collection ilmika
        </p>
      </div>
    </footer>
  );
}
