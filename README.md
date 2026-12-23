# 🍕 Pizza Palace — Food Ordering Platform

![Project cover](docs/cover.jpg)

A bilingual (Arabic RTL / English) food ordering platform built with
**Next.js 15 (App Router)**, **React 19**, and **TypeScript**: browse a menu,
customize items, check out with Stripe, and track the order live.

**🔗 Live demo:** https://food-ordering-app-one-phi.vercel.app

> Independent portfolio project by a frontend-focused developer. The backend
> side is handled through Next.js Server Actions/API routes with Prisma and
> PostgreSQL — it is a showcase of product UI and integration work, not a
> production restaurant system with real customers.

## ✨ Features

- **Bilingual UI with full RTL** — Arabic (Cairo font, natural copy, localized
  prices/numbers/dates) and English, via next-intl locale routing
- **Menu discovery** — category filtering, instant search, sorting
  (name/price), active-filter chips, and an empty state with reset
- **Product customization** — sizes and extras with live price updates,
  quick add-to-cart from menu cards
- **Cart & checkout** — quantity steppers, itemized summary, a visible
  checkout-steps indicator (Cart → Details → Payment → Confirmation), and
  Stripe payment with webhook confirmation
- **Live order tracking** — visual status timeline
  (Pending → Confirmed → Preparing → Out for Delivery → Delivered) updated in
  real time with Pusher
- **Accounts & roles** — NextAuth (Auth.js v5) with Prisma adapter;
  `USER` / `ADMIN` / `DELIVERY` roles, admin dashboard for products, users and
  orders, and a delivery dashboard
- **Polish** — loading skeletons, localized SEO metadata with Open Graph and
  hreflang, `next/image` optimization (AVIF/WebP), Cloudinary image uploads,
  dark mode, Zod validation on forms and server actions

## 📸 Screenshots

Real screenshots are pending — the cover image above is a project cover, not
a screenshot. Screenshots of the home, menu, cart, and tracking pages will be
added here.

## 🛠️ Tech Stack

| Area | Tools |
|---|---|
| Framework | Next.js 15.5 (App Router, Server Actions), React 19 |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4, Radix UI primitives, Lucide icons, next-themes |
| State | Redux Toolkit (cart), Zustand |
| Database & ORM | PostgreSQL (Neon), Prisma 6 |
| Authentication | NextAuth.js (Auth.js v5) + Prisma adapter |
| Payments | Stripe (checkout + webhooks) |
| Validation | Zod |
| i18n / Realtime / Media | next-intl, Pusher, Cloudinary |
| Deployment | Vercel |

## 🚀 Getting Started

```bash
git clone https://github.com/zszoshosha/food-ordering-app.git
cd food-ordering-app
npm install
```

Create a `.env` file based on `.env.example` with your own values:

```env
DATABASE_URL=
DIRECT_URL=
NEXTAUTH_SECRET=
NEXTAUTH_URL=
NEXT_PUBLIC_APP_URL=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
# Optional realtime (Pusher)
PUSHER_APP_ID=
PUSHER_KEY=
PUSHER_SECRET=
PUSHER_CLUSTER=
NEXT_PUBLIC_PUSHER_KEY=
NEXT_PUBLIC_PUSHER_CLUSTER=
```

Then set up the database and run the dev server:

```bash
npx prisma migrate dev
npx prisma db seed   # seeds sample categories and one product
npm run dev
```

The seed creates sample menu data only — **no demo account is published**;
register a new account in the app to try the ordering flow.

## 🗂️ Project Structure

```
src/
  app/
    [locale]/        # all pages: home, menu, cart, pay, orders, profile,
                     # admin, delivery, about, contact, auth
    api/             # route handlers (orders, products, Stripe, uploads…)
    actions/         # server actions
  components/        # header, footer, menu, cart/checkout, admin, delivery, ui
  i18n/locales/      # next-intl UI messages (ar/en)
  dictionaries/      # server-only typed dictionary for forms/auth/admin
  lib/               # auth, formatters, SEO helpers, utilities
  redux/             # cart state
prisma/              # schema, migrations, seed
```

## 🌐 Internationalisation notes

Two translation systems coexist on purpose — do not merge them without
migrating the typed server code first:

- **`src/i18n/locales/{ar,en}.json`** — next-intl UI messages, loaded by
  `src/i18n/request.ts` and consumed with `useTranslations` /
  `getTranslations` in components.
- **`src/dictionaries/{ar,en}.json`** — server-only typed dictionary
  (shape defined by `src/types/translations.ts`), loaded via
  `src/lib/translation.ts` (`getTrans`) for form fields, auth and admin
  server code. It is a different shape from the next-intl messages, so
  the two are kept separate.

All pages live under `src/app/[locale]/`; the middleware
(`localePrefix: "always"`, default locale `ar`) redirects unprefixed
paths such as `/` and `/menu` to their localized equivalents.

## 👤 Author

**Abd Elaziz Magdy** — Frontend Developer (React & Next.js), Jeddah, Saudi Arabia
GitHub: [@zszoshosha](https://github.com/zszoshosha)
