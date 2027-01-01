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

Login: everyone (customers AND admin) signs in at `/login` with
**email + password**. The first admin comes from `ADMIN_EMAIL` /
`ADMIN_PASSWORD` after `npm run seed` (created only if no admin exists;
a changed password is never overwritten). Forgot password: `/forgot-password`
emails a 6-digit code via Gmail SMTP (`SMTP_USER` / `SMTP_PASS`).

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
| Delivery/return policy texts | `app/policy/delivery/page.tsx`, `app/policy/return/page.tsx` |
| Contact info shown on /contact | Admin → Settings |
| Hide an abusive review | Admin → Reviews → লুকান |
| Customer forgot password | They use `/forgot-password` (code goes to their Gmail) |
| Admin password change | Admin → Settings → অ্যাডমিন পাসওয়ার্ড বদলান |

## Setup guides (MongoDB Atlas, Cloudinary, Netlify)

### 1. MongoDB Atlas (database)

1. Create a free account at <https://www.mongodb.com/cloud/atlas> → Build a
   Database → **M0 Free** → region Singapore (closest to BD).
2. Database Access → Add New Database User (username + strong password).
3. Network Access → Add IP → **0.0.0.0/0** (required for Netlify).
4. Database → Connect → Drivers → copy the connection string, put your
   password in it, and set it as `MONGODB_URI`. **That's the only change** —
   the code is identical in dev and production.
5. Run `npm run seed` once against Atlas to create the admin user.

### 2. Cloudinary (image hosting — optional but recommended)

1. Free account at <https://cloudinary.com> → Dashboard.
2. Copy **Cloud name / API Key / API Secret** into
   `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
3. Without these keys, production upload shows a clear error (it never
   silently saves to the server disk).

### 3. Netlify (hosting)

1. Push this folder to a GitHub repository.
2. <https://app.netlify.com> → Add new site → Import from GitHub.
3. Build command `npm run build`, publish directory `.next`
   (Netlify detects Next.js automatically via its runtime).
4. Site settings → Environment variables — add:
   `MONGODB_URI`, `AUTH_SECRET` (generate: `openssl rand -base64 32`),
   `NEXT_PUBLIC_SITE_URL` (your live URL),
   `ADMIN_EMAIL`, `ADMIN_PASSWORD`,
   `SMTP_USER`, `SMTP_PASS` (Gmail App Password — for password-reset emails),
   Cloudinary keys, and optionally `TELEGRAM_BOT_TOKEN`,
   `TELEGRAM_CHAT_ID`, `NEXT_PUBLIC_FB_PIXEL_ID`.
   **Leave `DEV_IFRAME_COOKIES` unset in production.**
5. Deploy. Then open `/login`, sign in with `ADMIN_EMAIL`, change the seed
   password immediately (Admin → Settings — a warning shows until you do),
   and fill Settings (payment numbers, charges, contact).

## Testing

- `npm test` — unit + integration (needs no setup; uses an in-memory MongoDB)
- `npm run e2e` — real-browser Playwright flow (needs `npm run dev:db`,
  a seeded DB and the production server running on port 3000)
