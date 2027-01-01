"use client";
// Sticky site header: text logo, desktop nav, mobile drawer menu.
// The cart button is a placeholder until the cart ships in phase 2.

import Link from "next/link";
import { useState } from "react";
import { Menu, X, ShoppingBag, User } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCart } from "@/components/cart/CartProvider";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/shop?category=mens", label: "Men" },
  { href: "/shop?category=womens", label: "Women" },
  { href: "/shop?category=couple", label: "Couple" },
  { href: "/shop?category=smart", label: "Smart" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const { count, openCart } = useCart();

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-ink/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex flex-col leading-tight" aria-label="Subhanallah Collection ilmika — Home">
          <span className="font-display text-lg tracking-wide sm:text-xl">
            Subhanallah <span className="text-gold italic">Collection</span>
          </span>
          <span className="text-[10px] uppercase tracking-[0.35em] text-mist">
            ilmika
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-mist transition-colors hover:text-gold"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Link
            href="/account"
            className="p-2 text-ivory transition-colors hover:text-gold"
            aria-label="My account"
          >
            <User className="h-5 w-5" aria-hidden />
          </Link>
          <button
            type="button"
            className="relative p-2 text-ivory transition-colors hover:text-gold"
            onClick={openCart}
            aria-label={`Cart, ${count} items`}
          >
            <ShoppingBag className="h-5 w-5" aria-hidden />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-ink">
                {count}
              </span>
            )}
          </button>
          <button
            type="button"
            className="p-2 text-ivory md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            aria-label="Mobile"
            className="border-t border-line bg-coal md:hidden"
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            <ul className="space-y-1 px-4 py-4">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="block py-2 text-base text-ivory"
                    onClick={() => setOpen(false)}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
