<p align="center">
  <img src="frontend/public/logo.svg" alt="Ordexa logo" width="120" />
</p>

<h1 align="center">Ordexa</h1>

<p align="center">
  <strong>From Facebook chat to delivery.</strong><br />
  Order management for fashion sellers in Bangladesh — orders, fraud checks, courier booking, and customer updates from one dashboard.
</p>

---

## About

Ordexa is a multi-tenant SaaS platform for clothing and fashion sellers who sell through Facebook. Sellers send customers a secure order-form link in Messenger; customers submit their details and product choices without an account; the seller reviews, fraud-checks, confirms, books a courier, and keeps the customer updated — all from one workspace, instead of juggling chats, screenshots, spreadsheets, and manual courier entry.

The interface is bilingual (**English / বাংলা**) with light and dark themes, built Bangladesh-first: BDT pricing, local phone numbers, and local courier workflows (Steadfast).

## The problem

Fashion sellers in Bangladesh receive most orders through social channels, where order details end up scattered across conversations, comments, screenshots, and notes. That makes it hard to:

- Capture consistent customer and delivery information
- Confirm the exact product, size, color, quantity, and price
- Avoid duplicate, incomplete, or fake (COD fraud) orders
- Keep inventory accurate when several people handle orders
- Track which orders are awaiting confirmation, packing, shipment, or delivery
- Retrieve courier tracking information and update customers reliably

Ordexa replaces that manual process with one structured workflow, while keeping Facebook as the seller's primary sales channel.

## How it works

1. **Add your products** — upload your catalog with sizes, colors, and prices; Ordexa generates a secure, unique order form.
2. **Share the link** — send the form link to customers on Messenger. They fill in delivery details without creating an account.
3. **Verify & confirm** — review the submission, run a fraud check on the customer's phone number, and confirm with one click.
4. **Book the courier** — book Steadfast delivery directly from the dashboard; tracking codes and statuses sync automatically.
5. **Update the customer** — confirmations, PDF invoices, tracking links, and delivery updates go out automatically (Messenger/email).

## Features

- **Custom order forms** — per-product forms with sizes/colors/quantities, secure expiring links, seller review before an order is confirmed (a submission is never auto-confirmed).
- **Built-in fraud checker** — check customer phone numbers against delivery history to spot risky cash-on-delivery orders before confirming them.
- **1-click Steadfast booking** — book couriers from the dashboard with automatic tracking-code sync and delivery-status updates via webhooks/background workers.
- **Automated Messenger updates** — order confirmations, tracking links, and delivery notifications sent automatically, plus PDF invoices.
- **Real-time inventory** — track sizes, colors, and stock in real time with automatic stock deduction on confirmation, so items are never oversold.
- **Order & shipment management** — full lifecycle from submission → confirmation → packing → courier → delivered, with order history and timelines.
- **Seller dashboard & analytics** — operational metrics, billing/subscriptions, business workspaces, and team invitations.
- **Public storefront & tracking** — customer-facing storefront and order tracking pages.
- **Bilingual & themed** — full English/Bangla localization and light/dark themes.

## Technology stack

### Frontend (`frontend/`)

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) · React 19 · TypeScript |
| Styling | Tailwind CSS v4 · shadcn/ui + Radix UI · next-themes (dark mode) |
| Internationalization | next-intl (EN/BN, locale-prefixed routing) |
| Data & forms | TanStack Query · TanStack Form · Zod · Axios |
| UI/UX extras | Motion · GSAP · Three.js (LightRays hero) · Lottie · Lucide / HugeIcons · Recharts |
| Charts/_feedback | Recharts · Sonner toasts |

### Backend (`backend/`)

| Area | Technology |
| --- | --- |
| Runtime/API | Node.js · Express 5 · TypeScript |
| Database | PostgreSQL via Prisma 7 (`@prisma/client`, `pg` driver) |
| Background jobs | Redis (ioredis) · BullMQ workers (shipments, notifications, cleanup) |
| Auth & security | JWT (HTTP cookies) · bcryptjs · express-rate-limit · CORS |
| Files & mail | Cloudinary + Multer (product images) · Nodemailer + EJS templates |
| Documents | PDFKit (order invoices) |
| Validation | Zod |
| Integrations | Steadfast courier API + webhooks, Messenger notifications |

## Project structure

```
Ordexa/
├── frontend/                  # Next.js storefront, marketing site & dashboard
│   ├── app/[locale]/          # Localized routes (home, auth, dashboard, …)
│   ├── components/            # UI, home sections, dashboard, shared
│   ├── messages/              # en.json / bn.json translations
│   └── public/                # Static assets (logo, illustrations, payment icons)
├── backend/
│   ├── app/server.ts          # Express entrypoint
│   ├── app/src/modules/       # auth, businesses, products, orders, forms,
│   │                          # couriers, shipments, fraud, billing, webhooks, …
│   ├── app/src/workers/       # BullMQ workers (shipment, notification, cleanup)
│   └── prisma/                # Prisma schema & migrations
└── ordexa-plan-erd-prd.md     # Product plan / PRD / ERD
```

## Getting started

**Prerequisites:** Node.js 20+, PostgreSQL, Redis.

```bash
# Frontend — http://localhost:3000
cd frontend
npm install
npm run dev

# Backend — Express API (see backend/package.json scripts)
cd backend
npm install
npx prisma generate   # and apply migrations / set DATABASE_URL
npm run dev
```

Create the environment files first: `frontend/.env.local` (API base URL, keys) and `backend/.env` (`DATABASE_URL`, `REDIS_URL`, JWT secrets, Cloudinary/Mail/Steadfast credentials). See each folder's existing env example/config if present.

## Screenshots

<!-- TODO: replace the placeholder URLs below with real screenshots. -->

| Landing page | Dashboard |
| --- | --- |
| ![Landing page](frontend/public/Home.png) | ![Seller dashboard](frontend/public/dashboard.png) |

| Order form | Profile |
| --- | --- |
| ![Customer order form](frontend/public/order-form.png) | ![Fraud checker](frontend/public/profile.png) |

## Roadmap

- Deeper Messenger inbox automation (Meta platform),
- Additional couriers (Pathao, RedX),
- SMS notifications,
- Advanced analytics and accounting exports.

## License

Private project — all rights reserved unless otherwise stated.
