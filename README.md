# Subhanallah Collection ilmika — Online Watch Store

Watch store for Bangladesh: Cash on Delivery, advance delivery charge by
bKash/Nagad Send Money. Built with Next.js, TypeScript, Tailwind CSS and
MongoDB. See `ARCHITECTURE.md` for technical details and `PRODUCTION.md`
(Bangla) for the launch checklist.

## Run locally

```bash
npm install
cp .env.local.example .env.local   # fill values (see the file's comments)
npm run dev:db                     # terminal 1: local MongoDB (replica set)
npm run seed                       # once: admin + demo catalog
npm run dev                        # terminal 2: http://localhost:3000
```

Useful commands:

```bash
npm run build       # production build
npm run typecheck   # TypeScript check
npm run lint        # ESLint
npm test            # unit + integration tests (starts its own MongoDB)
npm run seed:remove # delete DEMO data only (real data untouched)
```

Admin panel: `/admin/login` — first account comes from
`ADMIN_SEED_PHONE` / `ADMIN_SEED_PASSWORD` after `npm run seed`.

## Project status

- ✅ Phase 1: design system, home, shop, product pages
- ✅ Phase 2: MongoDB, cart, checkout (bKash/Nagad), order rules + tracking,
  admin login + product CRUD, 23 tests
- ⬜ Phase 3: admin orders/payment verification, reports, alerts, settings UI
- ⬜ Phase 4: accounts, reviews, policies, SEO, deployment

## Where to change what

| What | Where |
|---|---|
| Colors (black/gold theme) | `app/globals.css` → `@theme` block |
| Fonts | `app/layout.tsx` (top) |
| Logo (text for now) | `components/layout/Header.tsx` and `Footer.tsx` |
| Menu links | `components/layout/Header.tsx` → `navLinks` |
| Hero heading / Bangla text | `components/home/Hero.tsx` |
| How-to-order steps | `components/home/HowToOrder.tsx` |
| Brand story text | `components/home/BrandStory.tsx` |
| Facebook page link | `components/layout/Footer.tsx`, `components/home/BrandStory.tsx` |
| Footer phone/address placeholders | `components/layout/Footer.tsx` |
| Demo products (seed source) | `lib/dev/demo-data.ts` |
| Demo-mode banner | `components/ui/DemoBanner.tsx` (remove from `app/layout.tsx`) |
| Delivery charges, bKash/Nagad numbers, instructions | Admin → Settings (asks your password again; every change is logged) |
| Telegram order alerts (optional) | `.env.local` → `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` (empty = off) |
| Coupons | Admin → Coupons |
| Block a customer phone | Admin → Customers → ব্লক করুন |
| Courier slip / invoice print | Admin → order detail → স্লিপ / ইনভয়েস buttons |
| Sales report + CSV backup | Admin → Reports |
| Order statuses + allowed changes | `services/orderStatus.ts` |
| COD on/off per product | Admin → product edit → "ক্যাশ অন ডেলিভারি (COD) চালু" checkbox |
| Pricing/discount rules | `services/pricing.ts` |
| Checkout labels/texts (Bangla) | `components/checkout/CheckoutForm.tsx` |

## Setup guides (MongoDB Atlas, Cloudinary, Netlify)

Added in phases 2–4, when each service is actually wired in.
