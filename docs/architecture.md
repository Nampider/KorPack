# KorPack architecture

## Current stack

| Layer             | Implementation                                               | Reason                                                                                                         |
| ----------------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Application       | Next.js 16 App Router + React 19 (Webpack production builds) | Real routes and server-rendered page shells, with a path to catalog SEO and backend endpoints in the same app  |
| Language          | TypeScript with strict checking                              | Shared product, cart, freight, and order contracts                                                             |
| Styling           | Tailwind CSS 4, compiled at build time                       | Preserves the supplied design without a runtime CDN dependency                                                 |
| Typography/assets | Self-hosted Inter/JetBrains Mono; local SVGs                 | Builds and previews do not depend on Google Fonts or remote images                                             |
| Catalog database  | PostgreSQL with Drizzle ORM and committed SQL migrations     | Standard Postgres, so the host (Neon initially) can change; prices are stored as whole thousandths of a dollar |
| UI state          | React context and component state                            | Sufficient for this storefront; no Redux or separate state framework needed yet                                |
| Demo persistence  | Validated, versioned localStorage                            | Retains drafts across refreshes; easily replaced by an authenticated server repository                         |
| Verification      | TypeScript, Node test runner through tsx, production build   | Pricing boundaries, MOQ validation, cart merging, freight, samples, and malformed storage                      |

Official setup references: [Next.js installation](https://nextjs.org/docs/app/getting-started/installation) and [Tailwind Next.js integration](https://tailwindcss.com/docs/installation/framework-guides/nextjs).

## Code structure

```text
src/
  app/                 Routes, shared layout, metadata, global styles
    page.tsx           Home
    catalog/           Redirect to the home item list
    quotes/            Request a quote, history, accept or decline
    admin/             Staff-only pricing, company approval, and messages
    contact/           Contact form for verified accounts, and sample kits
    account/           Sign-in, company details, approval status
  components/          Page sections, header/footer, price demo, item list, dialogs
  data/                Sample products (database seed)
  db/
    schema.ts          Tables and constraints
    products.ts        Product queries, independent of the connection
    accounts.ts        Buyer and company queries
    quotes.ts          Quote queries, split into buyer and staff-only
    verification.ts    Hourly limit for resending verification emails
    messages.ts        Contact messages and their hourly limit
    index.ts           Server-only connection pool and data access
    seed.ts            Adds missing sample products
  lib/
    catalog.ts         Product/cart/order types, pricing, MOQ and totals
    storage.ts         Runtime validation of persisted demo data
    auth0.ts           Auth0 client, or null when not configured
    account.ts         The signed-in buyer; use for every account check
    company.ts         Company form validation
    contact.ts         Contact form validation
    quote.ts           Quote pricing, expiry, and form parsing
    verification.ts    Asks Auth0 to resend a verification email
    email.ts           Resend email, off when not configured
    catalog.test.ts    Domain and persistence regression tests
  proxy.ts             Auth0 login, logout, and callback routes
  state/store.tsx      Shared draft cart, order history, demo buyer and notifications
drizzle/               Generated SQL migrations
public/products/       Supplied product illustrations extracted as SVG files
docs/reference/        Original supplied HTML, preserved for comparison
```

The root layout loads active products from the database on each request and passes them to the shared provider; pricing functions take the product list as an argument, so the server can reuse them for authoritative totals. Routes own page composition. Components own presentation and local interaction. Pricing logic is independent of React and the database. The shared provider owns the demo data lifecycle. JSX replaces string-built HTML and inline global handlers, so buyer-entered values are rendered as escaped text.

Price rates are stored as thousandths of a dollar and line totals round to cents. Cart lines merge by SKU. The last price tier remains valid above the reference band's upper limit. Quantity must be a whole number between the SKU MOQ and 10 million; case quantities inform pallet estimates but are not enforced as buying increments. Sample kits remain independent items, including in sample-only orders. Reorders are recalculated with current prices.

## Production phase: recommended direction

Keep one Next.js application initially. A separate microservice backend is unnecessary for the current scope.

- **PostgreSQL + Drizzle:** products, price tiers, companies, users, quotes, and quote items are implemented. Invoices, fulfillment, and audit records come later. Neon is the initial host.
- **Managed authentication:** Auth0 (Okta's customer identity product) handles signup, login, and passwords. Users, companies, and approval status are in our database, linked by Auth0 user ID and saved when the buyer submits their company details. Each signup creates its own pending company; users never join an existing one by typing its name. Invitations and admin roles are still to do. Company authorization must be enforced on the server for every order and account operation.
- **Next.js server endpoints/actions:** validate requests, recompute authoritative pricing, verify MOQs and stock, and persist draft/submitted orders transactionally. Client totals are display estimates only.
- **Object storage:** product photos, CAD/spec sheets, certification documents, and purchase-order attachments; private signed access where needed.
- **Transactional email:** Resend alerts staff to new requests and answers, and buyers to new prices. Email is best-effort; the database is the record. Contact messages are saved first, then emailed to staff the same way.
- **Email verification:** Auth0 sends the link and records the result. The session only learns about it at sign-in, so "I've verified my email" sends the buyer through sign-in again. Resending uses a separate Auth0 application with `update:users`, and the Management API needs the tenant's own domain: if you add a custom Auth0 domain, give `lib/verification.ts` the original one.
- **Contact messages:** private messages to staff, not a forum. Only signed-in buyers with a verified email can send them, at most 5 an hour per account. The reply address comes from the account, not the form. `CONTACT_EMAIL` is shown to everyone when set.
- **Seller:** the US company sells every order at launch, in USD. Each quote records its selling company and currency so Korean sales can be added later.
- **Payments/ERP:** recommended: bank transfer for the pilot, then hosted invoices from a payment provider. B2B quote approval, invoice payment, and Net-30 credit terms do not require a card checkout in this frontend phase.

Core relationships:

```mermaid
erDiagram
  COMPANY ||--o{ MEMBERSHIP : has
  USER ||--o{ MEMBERSHIP : joins
  PRODUCT ||--o{ PRICE_TIER : prices
  COMPANY ||--o{ PURCHASE_ORDER : places
  PURCHASE_ORDER ||--|{ ORDER_LINE : contains
  PRODUCT ||--o{ ORDER_LINE : references
  COMPANY ||--o{ QUOTE_REQUEST : requests
```

Order lines should snapshot product name, SKU, quantity, accepted unit price, and currency, with freight/tax totals stored on the order. Do not recalculate historical invoices using today's catalog prices. Use idempotency keys for PO submission, explicit order statuses, company-scoped reads/writes, and audit records for changes.

## Build sequence

1. **Completed in this phase:** reference design conversion, real routes, working frontend interactions, local demo persistence, and core pricing tests.
2. **Catalog:** the product database is done. Still to do: verify supplier content, product photos/specs, actual price tiers, MOQs/case increments, and freight rules; add an admin area.
3. **Buyer accounts and quotes:** done, including approval and email. Still to do: invitations for colleagues and attachments.
4. **Orders:** invoices, payment tracking, fulfillment, and any ERP integration, starting from accepted quotes.
5. **Launch:** production content review, accessibility/browser testing, monitoring, backups, deployment, and indexing of public routes.

Decided: an account with a verified email is required to request a quote, but not to browse or fill a cart. Company approval happens before KorPack sends a price, not before the request. Buyers request a quote instead of paying at checkout, and list prices stay visible as estimates. KorPack confirms the final cost, including freight, in the quote.

Quotes copy each item's name, quantity, and prices, so later catalog edits change nothing. The server always reprices the cart. A buyer's answer only counts for the exact price they saw. Freight covers delivery to the buyer's address and is entered by staff.

Open business decisions for the next phase: delivery options for large orders, payment/credit terms, inventory source, company approval rules, pricing by buyer, and supported destination/currency combinations. These do not block the frontend implementation.
