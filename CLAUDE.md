@AGENTS.md

# House of Neeya: Project Guide

## What This Project Is

House of Neeya is a fashion e-commerce store for Nigerian customers, focused on curated clothing, footwear and handbags. It has a customer storefront and an admin area. The experience should feel polished and editorial while supporting practical shopping. Prices and delivery fees are in Nigerian naira (NGN / ₦).

Treat this file as project context, not proof that a flow works. Read the code that owns a behaviour before extending it, and describe unfinished parts honestly.

## Technology and Commands

- Next.js `16.2.9` App Router, React `19.2.4`, TypeScript with strict checking.
- Tailwind CSS v4 with theme tokens in `src/app/globals.css`. Reusable primitives are in `src/components/ui/`.
- `@/*` resolves to `src/*`.
- Zustand for client cart and wishlist state. TanStack Query for server data (products, orders, dashboard, analytics). React Hook Form and Zod for forms.
- Supabase (`@supabase/ssr`): clients are in `src/utils/supabase/` (`client.ts` browser, `server.ts` server components and route handlers, `middleware.ts` session refresh, `admin.ts` service role).
- Cloudinary for product images. Resend for optional contact and newsletter emails.
- Scripts: `npm run dev`, `npm run build`, `npm run lint`.
- There is no test script. Do not say tests passed unless a test command exists and was run.

**Next.js rule:** this repo warns that the installed Next.js version differs from commonly remembered conventions. Before changing application code, read the relevant guide under `node_modules/next/dist/docs/` and follow its current API and deprecation notes. One known difference: `src/proxy.ts` (exporting `proxy`) replaces `middleware.ts`.

## Application Map

Routes live under `src/app/`:

- Storefront group `(store)`: `/`, `/shop`, `/about`, `/contact`, `/checkout`, `/profile`, `/orders`. The layout adds `NavBar` and `FooterLayout`.
- Auth group `(auth)`: `/login`, `/signup`, `/forgot-password`, `/reset-password`.
- Admin: `/admin/dashboard`, `/admin/products`, `/admin/orders`, `/admin/analytics`, `/admin/settings`. The layout supplies the sidebar, announcement strip, breadcrumb and the product-form provider.
- Route handlers: `/api/checkout`, `/api/contact`, `/api/newsletter`, `/api/sign-cloudinary-params`, and `/auth/callback` for email links.

Route groups in parentheses do not appear in the URL. Keep route files thin and put domain logic in the matching feature or section.

Main source areas:

- `src/features/product/`: types, services, mappers, hooks (`useProducts`), shop filter/sort/URL-state helpers, product cards and grid. `data/products.ts` is a leftover seed file that nothing should import; delete it once `knip` confirms.
- `src/features/cart/`, `src/features/wishlist/`: components and Zustand stores. Both stores persist to localStorage and use `skipHydration`.
- `src/features/checkout/`: form, order summary, confirmation screen, schema, delivery fees and payment-account constants.
- `src/features/orders/`: customer order list, tracker and status helpers.
- `src/features/auth/`, `src/features/profile/`, `src/features/contact/`, `src/features/newsletter/`: forms, schemas and services.
- `src/features/admin/`: products, orders, dashboard, analytics and shared admin components.
- `src/sections/`: composed page sections (`home`, `about`, `contact`).
- `src/components/layout/`, `shared/`, `ui/`: site shell, cross-page components, primitives.
- `src/providers/`: UI toggle contexts and `storeSync.tsx`, which syncs cart and wishlist with Supabase for signed-in users.
- `src/lib/`: formatting and helpers (`formatCurrency`, `formatDate`, `selectIn`, `postJson`).

Use the `src/components/index.ts` barrel only for what it already exports. Keep feature-owned components inside their feature.

## Existing Behaviour and Boundaries

- **Products** come from Supabase through `features/product/api/product.services.ts` and `useProducts()`. The storefront reads `status = 'published'` only. Admin reads everything; RLS returns drafts to admins only.
- **Checkout** is implemented. `POST /api/checkout` validates input with Zod, loads prices and stock from the database (never from the browser), adds the delivery fee from `DELIVERY_FEES`, and writes address, order and order items with the service-role client. Orders start as `unfulfilled` and `pending`.
- **Stock** is reduced by the Postgres function `decrement_stock` (see `decrement_stock.sql`), called with `db.rpc` as the last step of checkout. It updates every product or none. If it fails, the route deletes the order items, order and address it just created. Cancelling an order does not restock; that is not built.
- **Payment** is manual bank transfer plus a WhatsApp proof link. There is no payment gateway. Admins mark orders paid, and shipping or delivery cannot be set until payment is marked paid. Do not imply automatic payment processing.
- **Auth** is Supabase only (email and password, plus anonymous guest sessions). Roles are read from `app_metadata.role`. `user_metadata` holds profile details only and must never be used for permissions.
- **Access control:** `src/proxy.ts` is a first gate (redirects). The real boundary is Row Level Security. Admin pages read through the browser client with the user's own session, so RLS must keep working. Check `supabase-schema.md` and the live policies before changing data access.
- **Service-role key:** only `src/utils/supabase/admin.ts` uses it, and only route handlers may import that file. Never expose it to client code or prefix it with `NEXT_PUBLIC_`.
- **Cart identity** is product ID plus colour plus size. Keep that when changing cart actions or UI.
- **Dates:** Supabase `timestamp` columns come back without a timezone. Use `parseDbDate` and `formatDate`, and the WAT (UTC+1) day helpers in `features/admin/dashboard/lib/dayRanges.ts`.
- **Large `.in()` filters** break past roughly 200 IDs. Use `selectIn` in `src/lib/selectIn.ts`.
- **Admin Settings** is a disabled preview. Delivery fees live in `src/features/checkout/lib/checkout.constants.ts`.
- **Placeholder content:** the About stats and home page reviews are hardcoded sample content.

## UI and Product Design

- Follow the existing visual language: refined fashion retail, editorial serif headings with restrained sans-serif UI, generous spacing, warm neutral surfaces, muted gold, green and rust accents. It is a storefront, not a generic SaaS dashboard.
- Use the CSS variables and Tailwind theme mappings in `src/app/globals.css`. Fonts are set in `src/app/layout.tsx` (`Cormorant Garamond`, `DM Sans`, `Noto Sans`, `Playfair Display`). Reuse them.
- Prefer existing primitives in `src/components/ui/`. Many components use a compound pattern (`Card.Image`, `SectionLayout.Heading`). Match it. Check a component's real props before assuming shadcn or Base UI behaviour; local components differ from upstream. `lucide-react` is available for icons.
- Keep layouts responsive and accessible. Provide loading, empty and error states. Use `next/image` and keep to the Cloudinary host in `next.config.ts`.
- Format prices with `src/lib/formatCurrency.ts`. Keep delivery-fee behaviour unless asked to change it.

## How to Make Changes

1. Trace the route to the component, store or service, and types that own the behaviour. Prefer the closest existing pattern over a new state or API layer.
2. Check whether a flow uses client state, Supabase or only presentation. Stay inside the existing boundary.
3. For changed data contracts, update types, Zod schema, mapper, service and consuming UI together. Treat the table schema and RLS policies as separate checks.
4. Keep edits targeted. Avoid broad refactors during a focused change.
5. Check desktop and mobile layouts for UI work.
6. Run the narrowest useful check, then `npm run lint` or `npm run build`. Report exactly what ran, and say so when nothing could be run.
7. Do not add dependencies, migrations, payment or auth integrations, or new architectural layers without confirming the need first.

When a request is ambiguous, ask only what changes the implementation. Otherwise state a small assumption, build the focused change, and note what remains.