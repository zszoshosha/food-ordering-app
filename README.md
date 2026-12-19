# 🍔 Food Ordering & Management System

A full-stack food ordering platform built with **Next.js 15 (App Router)**, **React 19**, and **TypeScript** — with authentication, a dynamic cart, Stripe payments, real-time updates, and multi-language support.

**🔗 Live demo:** https://food-ordering-app-one-phi.vercel.app/en

## ✨ Key Features

- **Next.js App Router architecture** — Server Components for a small client bundle and fast initial load, Server Actions for type-safe data mutations
- **Multi-provider authentication** — NextAuth.js (Auth.js v5) with Prisma adapter, OAuth and credentials
- **Cart & checkout** — dynamic cart with Stripe checkout and webhook handling for payment confirmation
- **Relational data modelling** — Prisma ORM with PostgreSQL, migrations, and end-to-end type safety
- **Validation everywhere** — Zod schemas shared between client forms and server actions
- **Internationalisation** — multi-language routing and messages with next-intl
- **Real-time updates** — Pusher channels for live order/status changes
- **Image management** — Cloudinary uploads and optimised delivery
- **Responsive UI** — Tailwind CSS 4, Radix UI primitives, dark mode with next-themes

## 🛠️ Tech Stack

| Area | Tools |
|---|---|
| Framework | Next.js 15 (App Router, Server Actions), React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4, Radix UI, Lucide icons |
| State | Redux Toolkit, Zustand |
| Database & ORM | PostgreSQL, Prisma |
| Authentication | NextAuth.js (Auth.js v5) |
| Payments | Stripe |
| Validation | Zod |
| i18n / Realtime / Media | next-intl, Pusher, Cloudinary |
| Deployment | Vercel |

## 🚀 Getting Started

```bash
git clone https://github.com/zszoshosha/food-ordering-app.git
cd food-ordering-app
npm install
```

Create a `.env` file with your own values:

```env
DATABASE_URL=
NEXTAUTH_SECRET=
# plus Stripe, Cloudinary and Pusher keys
```

```bash
npx prisma migrate dev
npm run dev
```

## 👤 Author

**Abd Elaziz Magdy** — Frontend Developer (React & Next.js), Jeddah, Saudi Arabia
GitHub: [@zszoshosha](https://github.com/zszoshosha)
