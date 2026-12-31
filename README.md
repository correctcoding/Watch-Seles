# Subhanallah Collection ilmika — Online Watch Store

Watch store for Bangladesh: Cash on Delivery, advance delivery charge by
bKash/Nagad Send Money. Built with Next.js, TypeScript, Tailwind CSS and
MongoDB. See `ARCHITECTURE.md` for technical details and `PRODUCTION.md`
(Bangla) for the launch checklist.

## Run locally

```bash
npm install
cp .env.local.example .env.local   # fill values (phase 1 needs none)
npm run dev                        # http://localhost:3000
```

Useful commands:

```bash
npm run build       # production build
npm run typecheck   # TypeScript check
npm run lint        # ESLint
```

## Project status

- ✅ Phase 1: design system, home, shop, product pages (demo data)
- ⬜ Phase 2: database, cart, checkout (bKash/Nagad), order tracking
- ⬜ Phase 3: admin panel, reports, alerts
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
| Demo products (until phase 2) | `lib/dev/demo-data.ts` |
| Demo-mode banner | `components/ui/DemoBanner.tsx` (remove from `app/layout.tsx`) |
| Delivery charges, payment numbers | Phase 2+: admin Settings (database), not code |

## Setup guides (MongoDB Atlas, Cloudinary, Netlify)

Added in phases 2–4, when each service is actually wired in.
