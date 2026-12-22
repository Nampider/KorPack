# KorPack architecture

## Stack chosen for phase one

| Layer             | Implementation                                               | Reason                                                                                                        |
| ----------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Application       | Next.js 16 App Router + React 19 (Webpack production builds) | Real routes and server-rendered page shells, with a path to catalog SEO and backend endpoints in the same app |
| Language          | TypeScript with strict checking                              | Shared product, cart, freight, and order contracts                                                            |
| Styling           | Tailwind CSS 4, compiled at build time                       | Preserves the supplied design without a runtime CDN dependency                                                |
| Typography/assets | Self-hosted Inter/JetBrains Mono; local SVGs                 | Builds and previews do not depend on Google Fonts or remote images                                            |
| UI state          | React context and component state                            | Sufficient for this storefront; no Redux or separate state framework needed yet                               |
| Demo persistence  | Validated, versioned localStorage                            | Retains drafts across refreshes; easily replaced by an authenticated server repository                        |
| Verification      | TypeScript, Node test runner through tsx, production build   | Pricing boundaries, MOQ validation, cart merging, freight, samples, and malformed storage                     |

Official setup references: [Next.js installation](https://nextjs.org/docs/app/getting-started/installation) and [Tailwind Next.js integration](https://tailwindcss.com/docs/installation/framework-guides/nextjs).

## Code structure

```text
src/
  app/                 Routes, shared layout, metadata, global styles
    page.tsx           Home
    catalog/           Redirect to the home item list
    orders/            Order history/reorder
    contact/           Quote/sample inquiry
    account/           Buyer account preview
  components/          Page sections, header/footer, price demo, item list, dialogs
  data/                Typed-at-import reference product/order fixtures
  lib/
    catalog.ts         Product/cart/order types, pricing, MOQ and totals
    storage.ts         Runtime validation of persisted demo data
    catalog.test.ts    Domain and persistence regression tests
  state/store.tsx      Shared draft cart, order history, demo buyer and notifications
public/products/       Supplied product illustrations extracted as SVG files
docs/reference/        Original supplied HTML, preserved for comparison
```

Routes own page composition. Components own presentation and local interaction. Pricing logic is independent of React. The shared provider owns the demo data lifecycle. JSX replaces string-built HTML and inline global handlers, so buyer-entered values are rendered as escaped text.

Price rates use thousandths of a dollar and line totals round to cents. Cart lines merge by SKU. The last price tier remains valid above the reference band's upper limit. Quantity must be a whole number between the SKU MOQ and 10 million; case quantities inform pallet estimates but are not enforced as buying increments. Sample kits remain independent items, including in sample-only orders. Saved order totals retain the selected freight estimate. Reorders are recalculated with current prices.

## Production phase: recommended direction, not installed

Keep one Next.js application initially. A separate microservice backend is unnecessary for the current scope.

- **PostgreSQL + Prisma:** relational catalog, price tiers, companies, memberships, quote requests, orders, line snapshots, and audit records. Begin with managed PostgreSQL; choose the provider alongside hosting.
- **Managed authentication:** choose an identity provider with organization memberships and buyer/admin roles once the buyer-approval workflow is defined. Company authorization must be enforced on the server for every order and account operation.
- **Next.js server endpoints/actions:** validate requests, recompute authoritative pricing, verify MOQs and stock, and persist draft/submitted orders transactionally. Client totals are display estimates only.
- **Object storage:** product photos, CAD/spec sheets, certification documents, and purchase-order attachments; private signed access where needed.
- **Transactional email:** quote receipt, buyer approval, PO acknowledgment, and shipment notifications after server persistence succeeds. Add rate limiting and spam protection to public forms.
- **Payments/ERP:** decide after the purchase workflow is confirmed. B2B quote approval, invoice payment, and Net-30 credit terms do not require a card checkout in this frontend phase.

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
2. **Catalog operations:** verify supplier content, product photos/specs, actual price tiers, MOQs/case increments, currencies, and freight rules; add database and admin workflows.
3. **Buyer accounts and quotes:** implement real organization authentication, approval, quote persistence, attachments, and email delivery.
4. **Purchase orders:** server-authoritative pricing, submission/approval, order history, invoices, fulfillment, and any ERP integration.
5. **Launch:** production content review, accessibility/browser testing, monitoring, backups, deployment, and indexing of public routes.

Open business decisions for the next phase: quote-first versus direct PO acceptance, payment/credit terms, inventory source, company approval rules, pricing by buyer, and supported destination/currency combinations. These do not block the frontend implementation.
