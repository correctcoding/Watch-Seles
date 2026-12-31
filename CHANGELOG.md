# CHANGELOG

## Phase 2.1 — 2027-01-01 (per-product COD switch)

- Product gets a `codAvailable` flag, editable in the admin product form
- COD on (default): customer sends only the delivery charge in advance
- COD off: full amount (price − discount + delivery charge) must be sent
  in advance by bKash/Nagad; nothing is collected on delivery
- If a cart mixes COD and non-COD items, the whole order becomes advance-paid
- Shown on product page, cart, checkout totals, success page and tracking
- Orders store `advanceAmount` separately; all totals still server-computed
- Tests: 26 passing (new unit + integration cases for COD off)

## Phase 2 — 2027-01-01

- MongoDB (Mongoose) wired in: local dev replica set with transactions
  (`npm run dev:db`), production needs only MONGODB_URI (Atlas) — no code change
- Models: User, Category, Product, Order, Coupon, Settings, RateLimit, AuditLog
- Seed: `npm run seed` (first admin from env + DEMO catalog + DEMO10 coupon),
  `npm run seed:remove` deletes demo data only
- Cart: drawer + cart page (localStorage; prices re-checked on server)
- Checkout: one page — BD phone validation, area charges, coupon, server-side
  totals, bKash/Nagad number with copy button + Send Money instructions,
  sender number + TrxID. ONE DB transaction: stock down + coupon count + order.
- Order rules: idempotency key (double submit safe), TrxID unique while active,
  status machine (payment_review → confirmed → shipped → delivered; cancelled/
  rejected/returned), stock restored at most once, TrxID released on reject/cancel
- Order tracking by order number + phone (rate limited)
- Auth.js login (phone/email + password, bcrypt 12, login rate limited)
- Admin (requested early): product list with search/publish-toggle/archive,
  full product editor (images upload/remove/reorder, variants, specs, flags),
  image upload behind one storage interface (dev: local folder)
- Rate limiting via MongoDB TTL records (serverless-safe)
- Tests: 23 passing (pricing, status machine, validators/injection, admin guard,
  + integration: stock race, duplicate TrxID, double submit, status flow)

## Phase 1 — 2027-01-01

- ARCHITECTURE.md: routes, data models, order flow, folder rules
- Next.js 16 + TypeScript strict + Tailwind 4 project setup
- Black & gold design system (tokens in `app/globals.css`), fonts:
  Playfair Display, Inter, Hind Siliguri
- Layout: sticky header with mobile drawer, footer with Facebook link,
  demo-mode banner
- Home: hero, category grid, new arrivals, how to order (Bangla),
  best sellers, brand story
- Shop: category/price/sort filters, search, pagination — all via URL params
  (works without JavaScript)
- Product page: gallery with zoom, variant picker, stock status, specs,
  related products, honest empty review state
- 404, loading and error pages
- Demo catalog (12 products, all labeled DEMO) in `lib/dev/demo-data.ts`,
  read through `lib/catalog.ts` so phase 2 can swap in MongoDB
- NOT in this phase: cart, checkout, database, admin — order buttons are
  visibly disabled with a Bangla note
