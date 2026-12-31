// Short brand story in Bangla with a Facebook page link.
import FacebookIcon from "@/components/ui/FacebookIcon";
import FadeUp from "@/components/motion/FadeUp";

const FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61579042414783";

export default function BrandStory() {
  return (
    <FadeUp>
      <div className="rounded-xs border border-line bg-coal px-6 py-10 text-center sm:px-10">
        <p className="text-xs uppercase tracking-[0.3em] text-gold">Our Story</p>
        <h2 className="mt-3 font-display text-2xl sm:text-3xl">
          Subhanallah <span className="text-gold italic">Collection</span> ilmika
        </h2>
        <div className="gold-line mx-auto mt-4 w-24" aria-hidden />
        <p className="mx-auto mt-5 max-w-2xl font-bangla text-sm leading-relaxed text-mist sm:text-base">
          আমরা Facebook-এ ঘড়ি বিক্রি দিয়ে শুরু করেছি। আমাদের লক্ষ্য একটাই —
          সাশ্রয়ী দামে ভালো মানের ঘড়ি, সৎ ব্যবসা আর ক্যাশ অন ডেলিভারির
          নিশ্চয়তা। এই ওয়েবসাইট থেকে এখন আরও সহজে অর্ডার করতে পারবেন।
        </p>
        <a
          href={FACEBOOK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center gap-2 border border-gold px-6 py-3 text-sm uppercase tracking-widest text-gold transition-colors hover:bg-gold hover:text-ink"
        >
          <FacebookIcon className="h-4 w-4" />
          Follow on Facebook
        </a>
      </div>
    </FadeUp>
  );
}
