# House of Neeya

A modern fashion e-commerce platform built for a curated Nigerian retail experience. House of Neeya brings together a customer-facing storefront and an administrative workspace for managing products, orders, and store performance.

> Built with Next.js, React, TypeScript, Tailwind CSS, Supabase, and Zustand.

## Overview

House of Neeya is designed around two connected experiences:

- **Storefront:** customers can discover products, browse the catalogue, select product variants, manage a cart and wishlist, create an order, and review their orders.
- **Store administration:** authorised administrators can manage the product catalogue, review and update orders, and monitor sales and customer activity through dashboard and analytics views.

The interface uses an editorial fashion-retail direction: warm neutral surfaces, considered typography, generous spacing, and restrained accent colours.

## Features

### Customer experience

- Responsive storefront with home, shop, about, and contact pages.
- Product catalogue with category navigation, filtering, sorting, and product variants.
- Variant-aware shopping cart: product, colour, and size are treated as a distinct cart line.
- Wishlist management.
- Persistent guest cart and wishlist state.
- Cart and wishlist synchronisation for signed-in customers.
- Customer authentication with Supabase.
- Checkout form with server-side validation, delivery-fee calculation, and order creation.
- Customer order history and order-status visibility.
- Contact form and newsletter subscription endpoints.

### Administration

- Protected admin area with dashboard, analytics, orders, products, and settings routes.
- Product creation and editing with schema validation.
- Product publishing, draft management, status updates, and deletion safeguards.
- Order search and status/payment-status management.
- Analytics for revenue, order volume, new customers, average order value, revenue trends, customer split, category performance, top products, and orders by state.
- Role-aware access enforced through Supabase claims and database Row Level Security (RLS).

### Supporting integrations

- Supabase for authentication and application data.
- Cloudinary for product-image delivery and signed admin uploads.
- Resend-backed email notifications used by contact/newsletter flows (where configured).
- TanStack Query for server-state fetching and cache invalidation.
- Recharts for analytics visualisations.

## Technology stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16.2.9 App Router |
| UI | React 19.2.4, TypeScript 5 |
| Styling | Tailwind CSS 4 |
| UI primitives | Base UI, locally configured shadcn components |
| Client state | Zustand 5 |
| Server state | TanStack Query 5 |
| Forms and validation | React Hook Form, Zod 4 |
| Backend and authentication | Supabase, `@supabase/ssr` |
| Image management | Cloudinary, next-cloudinary |
| Charts | Recharts 3 |
| Notifications | Sonner |
| Icons | Lucide React, React Icons |
| Code quality | ESLint 9 |

## Application structure

The application source lives in `src/` and is organised by route, feature, and shared responsibility.

```text
src/
├── app/
│   ├── (auth)/             # Login and signup routes
│   ├── (store)/            # Customer-facing storefront routes
│   ├── admin/              # Admin dashboard and management routes
│   ├── api/                # Checkout, contact, newsletter, upload-signing APIs
│   ├── auth/               # Authentication callback
│   ├── globals.css
│   └── layout.tsx
├── components/
│   ├── layout/             # Shared application shell
│   ├── shared/             # Cross-feature components
│   └── ui/                 # Reusable UI primitives
├── features/
│   ├── admin/              # Admin products, orders, analytics
│   ├── auth/
│   ├── cart/
│   ├── checkout/
│   ├── contact/
│   ├── newsletter/
│   ├── orders/
│   ├── product/
│   ├── profile/
│   └── wishlist/
├── providers/              # App providers and client-store synchronisation
├── sections/               # Composed home, about, and contact sections
├── lib/                    # Shared helpers and formatting
├── types/
├── utils/supabase/         # Browser, server, and admin Supabase clients
└── proxy.ts                # Next.js request/session and route gate
```

Route groups in parentheses are organisational and do not appear in the URL.

### Main routes

| Route | Purpose |
| --- | --- |
| `/` | Storefront home |
| `/shop` | Product catalogue |
| `/about` | Brand information |
| `/contact` | Contact page |
| `/checkout` | Checkout |
| `/login`, `/signup` | Customer authentication |
| `/profile` | Customer profile |
| `/orders` | Customer order history |
| `/admin/dashboard` | Admin overview |
| `/admin/analytics` | Store analytics |
| `/admin/orders` | Order management |
| `/admin/products` | Product catalogue management |
| `/admin/settings` | Admin settings |

## Getting started

### Prerequisites

- Node.js compatible with the installed Next.js 16 release.
- npm.
- A Supabase project with the tables, authentication configuration, and RLS policies expected by the application.
- Cloudinary credentials for image upload functionality.
- Resend credentials if email notifications are to be enabled.

### 1. Clone the repository

```bash
git clone https://github.com/anthonyakachukwu/House-of-Neeya.git
cd House-of-Neeya
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root. The following variables are referenced by the application; provide values from your own service accounts.

```dotenv
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Cloudinary
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Store contact and payment instructions
NEXT_PUBLIC_WHATSAPP_NUMBER=
NEXT_PUBLIC_BANK_NAME=
NEXT_PUBLIC_ACCOUNT_NAME=
NEXT_PUBLIC_ACCOUNT_NUMBER=

# Email notifications
# Configure the variables expected by the notification helper.
```

Keep service-role and Cloudinary API secrets on the server. Never prefix secret credentials with `NEXT_PUBLIC_`, commit `.env.local`, or expose privileged keys in client components. Confirm the exact email environment-variable names in the notification helper before configuring that integration.

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

There is currently no test script defined in `package.json`.

## Important implementation notes

- **Checkout pricing is server-authoritative.** The checkout API accepts product IDs, selected options, and quantities; it loads published product prices and stock from Supabase and calculates the order total and delivery fee on the server.
- **Order placement is not the same as online payment processing.** New orders are created with pending payment and unfulfilled status. The repository includes payment-instruction configuration and a WhatsApp proof-of-payment link; do not assume a payment gateway or automatic payment verification is integrated.
- **Cart identity includes variants.** A cart line is identified by product ID, colour, and size. Preserve this identity when changing cart logic.
- **Guest and account data are synchronised.** Cart and wishlist data are stored locally for guests and synchronised with Supabase for authenticated customers.
- **RLS is a security boundary.** The request proxy provides route-level session/role gating, while database policies must enforce access to protected records and mutations.
- **Service-role access is privileged.** The admin Supabase client bypasses RLS and must only be used in trusted server-side code.
- **Product data has feature-specific services and mappers.** Check whether a flow uses seed data or Supabase before changing its source of truth.

## Development guidelines

- Follow the existing feature-oriented structure; keep route files focused and put domain logic in the owning feature.
- Reuse shared components, design tokens, formatting helpers, and established form patterns.
- Validate external input with the relevant Zod schema.
- Keep database access, service-role credentials, and privileged operations on the server.
- Update types, schemas, mappers, services, and UI together when changing a data contract.
- Preserve responsive behaviour and accessible interactions.
- Run the relevant lint/build checks and report exactly which checks were performed.

For AI coding-agent instructions and deeper architectural constraints, see [CLAUDE.md](./CLAUDE.md) and [AGENTS.md](./AGENTS.md).

## Project

- Repository: [github.com/anthonyakachukwu/House-of-Neeya](https://github.com/anthonyakachukwu/House-of-Neeya)
