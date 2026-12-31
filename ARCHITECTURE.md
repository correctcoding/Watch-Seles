# ARCHITECTURE — Subhanallah Collection ilmika

Online watch store for Bangladesh. Cash on Delivery for products; delivery charge
paid in advance by manual bKash/Nagad Send Money. Mobile-first, black & gold design.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Server Components, Server Actions), TypeScript strict |
| Styling | Tailwind CSS 4, design tokens in `app/globals.css` |
| Database | MongoDB (Atlas in production, local replica set in development) + Mongoose |
| Auth | Auth.js — phone/email + password (bcryptjs 12 rounds); Google optional |
| Validation | Zod everywhere (env, forms, server actions, API) |
| Images | Cloudinary (production). Dev fallback: local folder behind one storage interface in `lib/dev/` |
| Animation | Framer Motion, light only, respects `prefers-reduced-motion` |
| Deploy | Netlify free plan |

## Folder layout

```
app/            Routes only (thin — render + call services/actions)
components/     UI components (layout/, home/, shop/, product/, admin/, motion/, ui/)
lib/            Shared helpers: db connection, format, env validation
lib/dev/        LOCAL-ONLY code (demo data, local image storage). Never used in production;
                missing production config = clear error, no silent fallback.
models/         Mongoose models (phase 2+)
actions/        Server Actions (mutations) — validate with Zod, check role, call services
services/       Business rules: pricing, stock, order status machine, coupons, reports
validators/     Zod schemas shared by client forms and server
types/          Shared TypeScript types
tests/          Vitest unit + integration, Playwright e2e
```

Rule: **business logic lives in `services/`**, never in components. Server Components
by default; `"use client"` only for interactivity (gallery, variant picker, drawer, forms).

## Routes

### Customer
| Route | Purpose |
|---|---|
| `/` | Hero, categories, new arrivals, best sellers (admin-flagged), how to order, brand story, Facebook link |
| `/shop` | Grid + filters (category, price, sort), search, pagination — all via URL search params (works without JS) |
| `/product/[slug]` | Gallery + zoom, variants, stock, Order Now / Add to Cart, WhatsApp, specs, related, reviews |
| `/cart` | Cart page (drawer is global) — phase 2 |
| `/checkout` | One short page: customer info → area → coupon → totals → bKash/Nagad → TrxID — phase 2 |
| `/order/success/[orderNumber]` | "Order received, NOT confirmed until payment verified" — phase 2 |
| `/track-order` | Order number + phone → status timeline — phase 2 |
| `/account`, `/wishlist` | Optional login, order history, saved addresses — phase 4 |
| `/about`, `/contact`, `/policies/*`, `not-found` | Static + contact form — phases 1/4 |

### Admin (`/admin/*`, phase 3) — role checked **on the server in every page, action and API route**
Dashboard, products (full editor), categories, orders (+payment verify, courier slip, invoice),
coupons, customers (+block phone), reports (+CSV), settings (payment numbers, charges, content), audit log.

### API routes (kept minimal — Server Actions preferred)
`/api/auth/[...nextauth]`, `/api/revalidate` (internal), upload signing endpoint (admin-only, signed, type/size limits).

## Data models (all `timestamps: true`, money = whole taka integers, dates UTC / shown in Asia/Dhaka)

- **User** — name, phone (unique), email (optional, sparse unique), passwordHash, role (`customer`|`admin`), addresses[], mustChangePassword, isBlocked
- **Category** — name, slug (idx), image, sortOrder, isActive
- **Product** — name, slug (idx), sku, brand, category (idx), description, images[{url, publicId, alt}], variants[{sku, color, price (idx via minPrice), compareAtPrice?, stock}], specs{dialSize, strap, waterResistance, battery}, badges[], isPublished, isArchived (delete = archive)
- **Order** — orderNumber (unique, unguessable e.g. `SC-XXXXXX` from crypto random), user?, customer{name, phone (idx)}, address, area (`inside_dhaka`|`outside_dhaka`), items[] (snapshot: name, sku, variant, unitPrice, qty, image), subtotal, discount, deliveryCharge, codAmount, payment{method, accountNumberPaidTo (snapshot), senderNumber, trxId, status, verifiedBy, verifiedAt, advanceOutcome (kept|refunded)}, status (idx) + statusHistory[], idempotencyKey (unique), adminNote, courierName, trackingCode, createdAt (idx)
- **Coupon** — code (unique), type (percent|fixed), value, minOrder, expiresAt, usageLimit, usedCount, isActive
- **Review** — product, user/order ref, rating, text, isApproved — **only from delivered orders**
- **Settings** — singleton: bKash/Nagad numbers + account type + on/off + instruction text, delivery charges, WhatsApp/phone/address/social, hero content, policy pages
- **ContactMessage**, **AuditLog** (who, what, before/after), **RateLimit** (key, count, expiresAt with TTL index — serverless-safe)

Unique TrxID rule: partial unique index on `payment.trxId` where order status ≠ rejected/cancelled,
so a rejected order releases its TrxID and admin can correct typos.

## Order flow (the money path)

```
Checkout (server action, all amounts recomputed on server from DB prices)
 │  Zod-validate → rate-limit check → coupon check → totals
 │  ONE MongoDB transaction:
 │    • decrement variant stock atomically (filter: stock >= qty) — fails if last item gone
 │    • increment coupon usedCount (filter: under limit)
 │    • insert Order (idempotencyKey blocks double submit; trxId unique index blocks reuse)
 ▼
Payment Review ──verify──▶ Confirmed ──▶ Shipped ──▶ Delivered ──▶ (Returned)
      │ reject/cancel           │ cancel                   
      ▼                         ▼
   Rejected / Cancelled  ──▶ restore stock ONCE (flag on order), release TrxID,
                             record advance charge outcome (kept|refunded)
```
Allowed transitions live in `services/orderStatus.ts` as a single state machine —
the admin UI and actions both use it. Every change appends to statusHistory + AuditLog.
Telegram alert on new order is fire-and-forget (failure never fails the order).

## Phase 1 scope (this phase)

No database yet. Demo catalog lives in `lib/dev/demo-data.ts` (all items labeled DEMO),
read through `lib/catalog.ts` so phase 2 can swap in MongoDB without touching pages.
Pages built: layout, home, shop (filters/search/pagination), product, 404, loading/error.
Cart/checkout buttons are visible but disabled with a note (phase 2).

## Environment variables (validated with Zod at startup — see `.env.local.example`)

`MONGODB_URI`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`, `CLOUDINARY_*`,
`ADMIN_SEED_PHONE/PASSWORD`, optional: `GOOGLE_CLIENT_ID/SECRET`,
`TELEGRAM_BOT_TOKEN/CHAT_ID`, `NEXT_PUBLIC_FB_PIXEL_ID`.
Optional integrations switch off silently when keys are missing; required production
settings missing = clear startup error (never a dev fallback).
