# KorPack

Frontend-first B2B packaging storefront built from the supplied HTML design. The original reference is preserved in `docs/reference/original.html`.

## Run locally

Requires Node.js 20.9+ (Node 24 LTS recommended) and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. No environment variables, accounts, or backend services are required.

```sh
npm run typecheck
npm test
npm run build
npm start
```

## Implemented

- Home page with the supplied sky-blue visual design, local fonts, SVG product illustrations, featured category tabs, and live tier-price estimator.
- `/catalog`: nine reference SKUs, text search, category/neck filters, sorting, empty state, and technical specifications with accurate pricing tiers.
- Bulk order drawer: minimum quantities, merged lots, volume discounts, freight estimate, sample kits, and browser-persisted drafts.
- `/orders`: reference order history, saved demo purchase orders, individual SKU reorders, and full-order reorders.
- `/contact`: validated demo inquiry form and sample-kit action.
- `/account`: explicitly simulated sign-in/registration flow; no passwords or real authentication.
- Responsive navigation, labeled controls, native modal focus trapping/Escape dismissal, reduced-motion support, and live notifications.

## Demo boundaries

This is a local frontend preview. Orders are saved only in the current browser; inquiries are not submitted; no email is sent. The demo buyer session is in-memory only; a company name entered on a saved order persists with that draft. Cart and order data use the versioned `korpack.demo.v1` localStorage key; invalid storage is discarded. The app still works in memory when storage is unavailable.

Product prices, shipping, company relationships, certifications, contact details, and fulfillment claims come from the supplied mockup and are unverified sample content. The app displays a preview banner and disables indexing. Replace/verify this content and connect the backend before production launch. DDP shipping uses a clearly labeled flat $420 demo estimate, not a real freight calculation. New drafts begin with an empty cart; the three supplied POs are sample history.

See [architecture and next steps](docs/architecture.md).
