// DEV ONLY — demo catalog, inserted into MongoDB by `npm run seed` and
// removed by `npm run seed:remove`. Every product is clearly labeled "DEMO".
// Delete this folder before launch (see PRODUCTION.md).

export interface SeedCategory {
  slug: string;
  nameEn: string;
  nameBn: string;
  image: string;
}

export interface SeedProduct {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  descriptionBn: string;
  images: { src: string; alt: string }[];
  variants: { sku: string; color: string; price: number; stock: number }[];
  specs: { labelBn: string; value: string }[];
  isFeatured: boolean;
  isNew: boolean;
  createdAt: string;
  /** false = no cash on delivery, full advance payment (default true) */
  codAvailable?: boolean;
}

export const demoCategories: SeedCategory[] = [
  { slug: "mens", nameEn: "Men's Watches", nameBn: "পুরুষদের ঘড়ি", image: "/demo/mens-classic.jpg" },
  { slug: "womens", nameEn: "Women's Watches", nameBn: "নারীদের ঘড়ি", image: "/demo/womens-rose.jpg" },
  { slug: "couple", nameEn: "Couple Sets", nameBn: "কাপল সেট", image: "/demo/couple-set.jpg" },
  { slug: "smart", nameEn: "Smartwatches", nameBn: "স্মার্টওয়াচ", image: "/demo/smartwatch.jpg" },
];

const demoNote =
  "\n\nএটি একটি ডেমো পণ্য — শুধু ওয়েবসাইট পরীক্ষার জন্য। আসল পণ্য শিগগিরই যোগ করা হবে।";

function product(p: SeedProduct): SeedProduct {
  return { ...p, name: `DEMO \u2014 ${p.name}`, descriptionBn: p.descriptionBn + demoNote };
}

export const demoProducts: SeedProduct[] = [
  product({
    id: "d1", slug: "demo-classic-gold-leather", name: "Classic Gold Leather",
    categorySlug: "mens", createdAt: "2026-12-28", isFeatured: true, isNew: true,
    descriptionBn: "ক্লাসিক ডিজাইনের অ্যানালগ ঘড়ি। গোল্ড কেস, চামড়ার বেল্ট, সাদা ডায়াল। অফিস বা যেকোনো অনুষ্ঠানে মানানসই।",
    images: [{ src: "/demo/mens-classic.jpg", alt: "DEMO Classic Gold Leather watch" }],
    variants: [
      { sku: "DEMO-MC-BLK", color: "Gold / Black Strap", price: 850, stock: 12 },
      { sku: "DEMO-MC-BRN", color: "Gold / Brown Strap", price: 850, stock: 7 },
    ],
    specs: [
      { labelBn: "ডায়ালের মাপ", value: "42 mm" },
      { labelBn: "বেল্ট", value: "PU লেদার" },
      { labelBn: "পানিরোধী", value: "স্প্ল্যাশ প্রুফ (হালকা পানি)" },
      { labelBn: "ব্যাটারি", value: "SR626 বাটন সেল" },
    ],
  }),
  product({
    id: "d2", slug: "demo-sport-chrono-black", name: "Sport Chrono Black",
    categorySlug: "mens", createdAt: "2026-12-26", isFeatured: true, isNew: true,
    descriptionBn: "স্পোর্টি লুকের ক্রোনোগ্রাফ-স্টাইল ঘড়ি। মজবুত কেস ও সিলিকন বেল্ট — প্রতিদিন ব্যবহারের জন্য আরামদায়ক।",
    images: [{ src: "/demo/mens-sport.jpg", alt: "DEMO Sport Chrono Black watch" }],
    variants: [{ sku: "DEMO-MS-ORG", color: "Black / Orange", price: 950, stock: 9 }],
    specs: [
      { labelBn: "ডায়ালের মাপ", value: "45 mm" },
      { labelBn: "বেল্ট", value: "সিলিকন" },
      { labelBn: "পানিরোধী", value: "3 ATM" },
      { labelBn: "ব্যাটারি", value: "SR626 বাটন সেল" },
    ],
  }),
  product({
    id: "d3", slug: "demo-heritage-white-dial", name: "Heritage White Dial",
    categorySlug: "mens", createdAt: "2026-12-18", isFeatured: false, isNew: false,
    descriptionBn: "সিম্পল ও রুচিশীল ডিজাইন। পাতলা কেস আর পরিষ্কার সাদা ডায়াল — যারা মিনিমাল পছন্দ করেন তাদের জন্য।",
    images: [{ src: "/demo/mens-classic.jpg", alt: "DEMO Heritage White Dial watch" }],
    variants: [{ sku: "DEMO-MH-SLV", color: "Silver / Black", price: 690, stock: 15 }],
    specs: [
      { labelBn: "ডায়ালের মাপ", value: "40 mm" },
      { labelBn: "বেল্ট", value: "PU লেদার" },
      { labelBn: "পানিরোধী", value: "স্প্ল্যাশ প্রুফ" },
    ],
  }),
  product({
    id: "d4", slug: "demo-executive-steel", name: "Executive Steel",
    categorySlug: "mens", createdAt: "2026-12-10", isFeatured: false, isNew: false,
    descriptionBn: "স্টেইনলেস স্টিল চেইন বেল্টের প্রিমিয়াম ঘড়ি। ওজনে ভারী, হাতে নিলেই দামি অনুভূতি।",
    images: [{ src: "/demo/mens-sport.jpg", alt: "DEMO Executive Steel watch" }],
    variants: [
      { sku: "DEMO-ME-GLD", color: "Gold Chain", price: 1450, stock: 5 },
      { sku: "DEMO-ME-SLV", color: "Silver Chain", price: 1350, stock: 0 },
    ],
    specs: [
      { labelBn: "ডায়ালের মাপ", value: "43 mm" },
      { labelBn: "বেল্ট", value: "স্টেইনলেস স্টিল চেইন" },
      { labelBn: "পানিরোধী", value: "3 ATM" },
    ],
  }),
  product({
    id: "d5", slug: "demo-rose-petite", name: "Rose Petite",
    categorySlug: "womens", createdAt: "2026-12-27", isFeatured: true, isNew: true,
    descriptionBn: "রোজ গোল্ড মেশ বেল্টের ছিমছাম ঘড়ি। ছোট ডায়াল, হালকা ওজন — প্রতিদিন পরার জন্য perfect।",
    images: [{ src: "/demo/womens-rose.jpg", alt: "DEMO Rose Petite watch" }],
    variants: [{ sku: "DEMO-WR-RSG", color: "Rose Gold", price: 750, stock: 11 }],
    specs: [
      { labelBn: "ডায়ালের মাপ", value: "28 mm" },
      { labelBn: "বেল্ট", value: "মেটাল মেশ" },
      { labelBn: "পানিরোধী", value: "স্প্ল্যাশ প্রুফ" },
    ],
  }),
  product({
    id: "d6", slug: "demo-ivory-minimal", name: "Ivory Minimal",
    categorySlug: "womens", createdAt: "2026-12-20", isFeatured: false, isNew: true,
    descriptionBn: "নাম্বারবিহীন পরিষ্কার আইভরি ডায়াল, চিকন গোল্ড কেস। শাড়ি বা ওয়েস্টার্ন — সব পোশাকের সাথে মানায়।",
    images: [{ src: "/demo/womens-minimal.jpg", alt: "DEMO Ivory Minimal watch" }],
    variants: [
      { sku: "DEMO-WI-BLK", color: "Gold / Black Strap", price: 650, stock: 14 },
      { sku: "DEMO-WI-RED", color: "Gold / Maroon Strap", price: 650, stock: 4 },
    ],
    specs: [
      { labelBn: "ডায়ালের মাপ", value: "30 mm" },
      { labelBn: "বেল্ট", value: "PU লেদার" },
      { labelBn: "পানিরোধী", value: "স্প্ল্যাশ প্রুফ" },
    ],
  }),
  product({
    id: "d7", slug: "demo-pearl-classic", name: "Pearl Classic",
    categorySlug: "womens", createdAt: "2026-12-08", isFeatured: false, isNew: false,
    descriptionBn: "পার্ল-লুক ডায়ালের ক্লাসিক নারীদের ঘড়ি। উপহার দেওয়ার জন্য চমৎকার পছন্দ।",
    images: [{ src: "/demo/womens-rose.jpg", alt: "DEMO Pearl Classic watch" }],
    variants: [{ sku: "DEMO-WP-GLD", color: "Gold", price: 890, stock: 8 }],
    specs: [
      { labelBn: "ডায়ালের মাপ", value: "32 mm" },
      { labelBn: "বেল্ট", value: "মেটাল" },
      { labelBn: "পানিরোধী", value: "স্প্ল্যাশ প্রুফ" },
    ],
  }),
  product({
    id: "d8", slug: "demo-couple-royal-set", name: "Couple Royal Set",
    categorySlug: "couple", createdAt: "2026-12-25", isFeatured: true, isNew: true,
    codAvailable: false, // demo: this one needs full advance payment
    descriptionBn: "ম্যাচিং কাপল সেট — একটি বড় ও একটি ছোট ঘড়ি, দুটোই গোল্ড কেস ও কালো ডায়াল। বিবাহবার্ষিকী বা উপহারের জন্য দারুণ।",
    images: [{ src: "/demo/couple-set.jpg", alt: "DEMO Couple Royal Set watches" }],
    variants: [{ sku: "DEMO-CR-GLD", color: "Gold / Black", price: 1690, stock: 6 }],
    specs: [
      { labelBn: "ডায়ালের মাপ", value: "42 mm + 30 mm" },
      { labelBn: "বেল্ট", value: "PU লেদার" },
      { labelBn: "পানিরোধী", value: "স্প্ল্যাশ প্রুফ" },
    ],
  }),
  product({
    id: "d9", slug: "demo-couple-classic-duo", name: "Couple Classic Duo",
    categorySlug: "couple", createdAt: "2026-12-12", isFeatured: false, isNew: false,
    descriptionBn: "সাশ্রয়ী দামের ম্যাচিং কাপল সেট। সিম্পল ডিজাইন, প্রতিদিন ব্যবহারের উপযোগী।",
    images: [{ src: "/demo/couple-set.jpg", alt: "DEMO Couple Classic Duo watches" }],
    variants: [{ sku: "DEMO-CC-BRN", color: "Gold / Brown", price: 1290, stock: 10 }],
    specs: [
      { labelBn: "ডায়ালের মাপ", value: "40 mm + 28 mm" },
      { labelBn: "বেল্ট", value: "PU লেদার" },
    ],
  }),
  product({
    id: "d10", slug: "demo-smart-fit-pro", name: "Smart Fit Pro",
    categorySlug: "smart", createdAt: "2026-12-29", isFeatured: true, isNew: true,
    descriptionBn: "কল নোটিফিকেশন, স্টেপ কাউন্ট ও হার্ট রেট ফিচারসহ স্মার্টওয়াচ। বাংলা নোটিফিকেশন সাপোর্ট করে।",
    images: [{ src: "/demo/smartwatch.jpg", alt: "DEMO Smart Fit Pro smartwatch" }],
    variants: [
      { sku: "DEMO-SF-BLK", color: "Black", price: 1850, stock: 13 },
      { sku: "DEMO-SF-PNK", color: "Pink Strap", price: 1850, stock: 3 },
    ],
    specs: [
      { labelBn: "ডিসপ্লে", value: "1.83 inch টাচ" },
      { labelBn: "ব্যাটারি", value: "একবার চার্জে ৫\u20137 দিন" },
      { labelBn: "পানিরোধী", value: "IP67" },
    ],
  }),
  product({
    id: "d11", slug: "demo-smart-lite", name: "Smart Lite",
    categorySlug: "smart", createdAt: "2026-12-15", isFeatured: false, isNew: false,
    descriptionBn: "বাজেটের মধ্যে স্মার্টওয়াচ — সময়, স্টেপ, নোটিফিকেশন। স্টুডেন্টদের জন্য জনপ্রিয়।",
    images: [{ src: "/demo/smartwatch.jpg", alt: "DEMO Smart Lite smartwatch" }],
    variants: [{ sku: "DEMO-SL-BLK", color: "Black", price: 990, stock: 20 }],
    specs: [
      { labelBn: "ডিসপ্লে", value: "1.69 inch টাচ" },
      { labelBn: "ব্যাটারি", value: "একবার চার্জে ৩\u20135 দিন" },
    ],
  }),
  product({
    id: "d12", slug: "demo-smart-ultra", name: "Smart Ultra",
    categorySlug: "smart", createdAt: "2026-12-05", isFeatured: false, isNew: false,
    descriptionBn: "বড় ডিসপ্লে ও ব্লুটুথ কলিং সুবিধার স্মার্টওয়াচ। সাথে এক্সট্রা বেল্ট ফ্রি (ডেমো তথ্য)।",
    images: [{ src: "/demo/smartwatch.jpg", alt: "DEMO Smart Ultra smartwatch" }],
    variants: [{ sku: "DEMO-SU-BLK", color: "Black", price: 2450, stock: 0 }],
    specs: [
      { labelBn: "ডিসপ্লে", value: "2.01 inch টাচ" },
      { labelBn: "ব্যাটারি", value: "একবার চার্জে ৪\u20136 দিন" },
      { labelBn: "পানিরোধী", value: "IP67" },
    ],
  }),
];
