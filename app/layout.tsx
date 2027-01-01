// Root layout: fonts, global metadata, header, footer, demo banner.
import type { Metadata } from "next";
import { Inter, Playfair_Display, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import DemoBanner from "@/components/ui/DemoBanner";
import { CartProvider } from "@/components/cart/CartProvider";
import CartDrawer from "@/components/cart/CartDrawer";
import FbPixel from "@/components/analytics/FbPixel";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});
const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: {
    default: "Subhanallah Collection ilmika — Watches in Bangladesh",
    template: "%s | Subhanallah Collection ilmika",
  },
  description:
    "পছন্দের ঘড়ি সাশ্রয়ী দামে — পুরুষ, নারী, কাপল সেট ও স্মার্টওয়াচ। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।",
  openGraph: {
    type: "website",
    siteName: "Subhanallah Collection ilmika",
    locale: "bn_BD",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="bn"
      className={`${inter.variable} ${playfair.variable} ${hindSiliguri.variable}`}
    >
      <body className="flex min-h-screen flex-col">
        <CartProvider>
          <FbPixel />
          <DemoBanner />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
