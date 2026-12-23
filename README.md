# KorPack

B2B packaging storefront with a Postgres product catalog, built from the supplied HTML design. The original reference is preserved in `docs/reference/original.html`.

## Run locally

Requires Node.js 20.9+ (Node 24 LTS recommended) and npm.

1. Create a Postgres database, for example a free [Neon](https://neon.com) project.
2. Copy `.env.example` to `.env` and set `DATABASE_URL`. Never commit `.env`.
3. Install, create the tables, add the sample products, and start:

```sh
npm ci
npm run db:migrate
npm run db:seed
npm run dev
```

Open http://localhost:3000.

```sh
npm run typecheck
npm test
npm run build
npm start
```

Tests and builds do not need a database; running the site does.

**See the [setup guide](docs/setup-guide.md)** for step-by-step instructions: Neon, Auth0 sign-in, admin access, email, testing the full quote flow, handling quotes, and fixing common problems.

## Managing products

`npm run db:studio` opens Drizzle Studio for viewing and editing data. Changes appear on the next page load.

- Prices are whole thousandths of a US dollar: `145` means $0.145.
- Set `active` to `false` to hide a product instead of deleting it. Products with no price tier are also hidden.
- `npm run db:seed` only adds missing sample products. It never overwrites existing ones.
- To change tables, edit `src/db/schema.ts`, run `npm run db:generate`, review the SQL in `drizzle/`, then run `npm run db:migrate`.

## Implemented

- Home page: a small price demo (item, quantity, price) followed by the full item grid with header search, category filters, and a quantity box on every item. Item names open specifications and price tiers.
- `/catalog` redirects to the item list on the home page.
- Order drawer: minimum quantities, merged items, volume pricing, and free sample kits. The cart is kept in the browser.
- `/quotes`: request a quote, then accept or decline it, and request the same items again.
- `/admin`: staff-only quote pricing, company approval, and sample-kit tracking.
- `/admin/messages`: staff-only list of contact form messages.
- `/contact`: private message form for verified accounts, optional public email address, and sample-kit action.
- `/account`: Auth0 sign-up and sign-in, company details, and approval status.
- Responsive navigation, labeled controls, native modal focus trapping/Escape dismissal, reduced-motion support, and live notifications.

## Demo boundaries

Products, accounts, quotes, and contact messages are stored in the database. Payment happens outside the site. The cart uses the `korpack.demo.v1` localStorage key; lines are dropped if their product is no longer available in that quantity.

Product prices, shipping, company relationships, certifications, contact details, and fulfillment claims come from the supplied mockup and are unverified sample content. The app displays a preview notice in the footer and disables indexing. Replace/verify this content and finish the remaining backend phases before production launch. Freight is never estimated; staff enter it in each quote.

See [architecture and next steps](docs/architecture.md).
