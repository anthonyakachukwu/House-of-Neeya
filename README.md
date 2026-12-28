# House of Neeya

A fashion store for Nigerian customers, selling curated footwear, clothing and handbags, with prices and delivery fees in naira (₦). It has two sides: a customer storefront, and an admin area for managing the catalogue, orders and sales analytics.

- **Live site:** https://house-of-neeya.vercel.app/

## Screenshots

<p align="center">
    <img src="./screenshots/homepage.png" width="96%" alt="Homepage Screenshot" />
</p>
<p align="center">
    <img src="./screenshots/shop.png" width="48%" alt="Shop Screenshot" />
    <img src="./screenshots/checkout.png" width="48%" alt="Checkout Screenshot" />
    <img src="./screenshots/order-tracker.png" width="48%" alt="Order Tracker Screenshot" />
    <img src="./screenshots/admin.png" width="48%" alt="Admin Dashboard Screenshot" />
</p>

## How payment works

Payment is a manual bank transfer, by design. There is no payment gateway.

1. The customer places an order. It is saved as `unfulfilled` and `pending` payment, and stock is reduced.
2. The confirmation screen shows the amount, the order reference and the store's bank details.
3. The customer transfers the money and sends proof on WhatsApp (a pre-filled link is provided).
4. An admin confirms the payment and marks the order as paid. Only paid orders can be marked shipped or delivered.

## Features

### Customers

- Home, shop, about and contact pages.
- Shop with search, category and price filters, in-stock filter, sorting and pagination. All of it is kept in the URL, so filtered pages can be shared.
- Variant-aware cart: product, colour and size make up one cart line.
- Wishlist.
- Guest cart and wishlist saved in the browser, merged into the account on sign-in.
- Sign up, sign in, password reset, and "Continue as guest" (Supabase anonymous sign-in).
- Checkout with server-side pricing and delivery fee by state.
- Order history with a progress tracker, and a profile page with saved delivery details.
- Contact form and newsletter sign-up (both with a honeypot field, and an optional email notification to the store).

### Admin

- Dashboard: revenue and orders today against yesterday, orders needing attention, low stock, recent orders and top products.
- Products: create, edit, save as draft, publish, move back to draft, delete. Image upload to Cloudinary with signed requests.
- Orders: search, filter by tab, mark paid or unpaid, mark unfulfilled, shipped, delivered or cancelled.
- Analytics: revenue, orders, new customers, average order value, revenue trend, new vs returning customers, category performance, top products and orders by state.
- Settings is a preview only. Nothing on it saves yet.

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16.2.9 (App Router), React 19.2.4, TypeScript 5 |
| Styling | Tailwind CSS 4, Base UI primitives, shadcn-style components |
| Client state | Zustand 5 (cart, wishlist) |
| Server state | TanStack Query 5 |
| Forms and validation | React Hook Form, Zod 4 |
| Backend | Supabase (Postgres, Auth, Row Level Security) with `@supabase/ssr` |
| Images | Cloudinary, `next-cloudinary` |
| Email | Resend (optional) |
| Charts | Recharts 3 |

## Getting started

### Prerequisites

- Node.js 20.9 or newer, and npm.
- A Supabase project.
- A Cloudinary account (for admin image uploads).
- A Resend account (optional, for contact and newsletter notifications).

### 1. Install

```bash
git clone https://github.com/anthonyakachukwu/House-of-Neeya.git
cd House-of-Neeya
npm install
```

### 2. Environment variables

Create `.env.local` in the project root.

```dotenv
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=        # server only

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
NEXT_PUBLIC_CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=            # server only

# Bank transfer details shown after checkout
NEXT_PUBLIC_WHATSAPP_NUMBER=      # international format, no "+", e.g. 2349131199267
NEXT_PUBLIC_BANK_NAME=
NEXT_PUBLIC_ACCOUNT_NAME=
NEXT_PUBLIC_ACCOUNT_NUMBER=

# Email notifications (optional, skipped when empty)
RESEND_API_KEY=                   # server only
CONTACT_NOTIFY_EMAIL=
```

Never prefix a secret with `NEXT_PUBLIC_` and never commit `.env.local`. If the bank details are empty, the confirmation screen tells the customer to ask for them on WhatsApp.

Cloudinary uploads use the `house-of-neeya` upload preset and folder, and `next.config.ts` allows images from one Cloudinary cloud. Update both if you use a different account.

### 3. Set up Supabase

1. Create the tables listed in `supabase-schema.md` and apply the Row Level Security policies in it.
2. Run `decrement_stock.sql` (in the SQL editor). Checkout calls this function to reduce stock for a whole order in one transaction.
3. In Authentication, turn on **Allow anonymous sign-ins** (needed for "Continue as guest") and add `<your-site-url>/auth/callback` to the redirect URLs.
4. Make yourself an admin. The role lives in `app_metadata`, which users cannot edit:

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'
   where email = 'you@example.com';
   ```

   Sign out and back in so the new role is in your token.
5. Check that `Wishlist items` has a unique constraint on `("userId", "productId")`, because the wishlist upsert relies on it.

### 4. Run

```bash
npm run dev
```

Open http://localhost:3000.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run lint` | Run ESLint |

There is no test script yet.

## Routes

| Route | Purpose |
| --- | --- |
| `/`, `/shop`, `/about`, `/contact` | Storefront |
| `/checkout` | Checkout and order confirmation |
| `/login`, `/signup`, `/forgot-password`, `/reset-password` | Authentication |
| `/profile`, `/orders` | Customer account (signed-in only) |
| `/admin/dashboard`, `/admin/products`, `/admin/orders`, `/admin/analytics`, `/admin/settings` | Admin (admin role only) |
| `/api/checkout` | Creates the order, server-side |
| `/api/contact`, `/api/newsletter` | Form submissions |
| `/api/sign-cloudinary-params` | Signs admin image uploads |
| `/auth/callback` | Email confirmation and password-reset links |

## Project structure

```text
src/
├── app/
│   ├── (auth)/          # Login, signup, password reset
│   ├── (store)/         # Storefront, checkout, profile, orders
│   ├── admin/           # Admin area
│   ├── api/             # Checkout, contact, newsletter, upload signing
│   └── auth/callback/   # Auth email links
├── components/          # layout, shared, ui
├── features/            # admin, auth, cart, checkout, contact, newsletter,
│                        # orders, product, profile, wishlist
├── providers/           # UI toggles and cart/wishlist sync
├── sections/            # Home, about and contact page sections
├── lib/                 # Formatting and helpers
├── utils/supabase/      # Browser, server, middleware and admin clients
└── proxy.ts             # Session refresh and route gate (Next.js 16)
```

## Security notes

- **RLS is the real boundary.** `src/proxy.ts` only redirects signed-out users and non-admins away from `/admin`, `/profile` and `/orders`. The database policies decide what each user can read or change.
- **Checkout never trusts the browser.** The browser sends product IDs, options and quantities. The server loads prices and stock from the database, adds the delivery fee for the state, and writes the order with the service-role client.
- **Stock is reduced atomically.** `decrement_stock` locks the rows, checks stock again and updates every product or none. If it fails, the order is removed.
- **The service-role client** (`src/utils/supabase/admin.ts`) bypasses RLS. Use it only in route handlers.
- **Roles** come from `app_metadata`. `user_metadata` is editable by the user and is only used for profile details.

## Known limitations

- No payment gateway or automatic payment checks.
- Cancelling an order does not return its stock.
- No product detail page; cards do not link anywhere.
- Delivery fees are fixed in `src/features/checkout/lib/checkout.constants.ts`. The admin Settings page is a preview.
- The About page stats and the home page reviews are placeholder content.
- No automated tests.