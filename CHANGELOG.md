# CHANGELOG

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
