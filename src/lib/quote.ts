import {
  canOrder,
  findProduct,
  SAMPLE_SKU,
  unitPrice,
  validItems,
  type CartItem,
  type Product,
} from "./catalog";

export const quoteStatuses = [
  "requested", // Waiting for KorPack
  "quoted", // Waiting for the buyer
  "accepted",
  "declined", // By the buyer
  "closed", // KorPack could not offer a quote
] as const;
export type QuoteStatus = (typeof quoteStatuses)[number];

export const QUOTE_DAYS = 14;

/** Prices are whole thousandths of a dollar ("mills"); totals are cents. */
export interface QuoteItem {
  sku: string;
  name: string;
  quantity: number;
  estimateMills: number;
  /** Null until KorPack sends its price. */
  finalMills: number | null;
}
export interface Quote {
  id: string;
  number: number;
  status: QuoteStatus;
  includesSample: boolean;
  deliveryAddress: string;
  notes: string;
  items: QuoteItem[];
  freightCents: number | null;
  totalCents: number | null;
  message: string;
  createdAt: Date;
  quotedAt: Date | null;
  expiresAt: Date | null;
}
export interface Offer {
  /** Final unit price for each SKU, in mills. */
  prices: Map<string, number>;
  freightCents: number;
  expiresAt: Date;
  message: string;
}

export const lineCents = (mills: number, quantity: number) =>
  Math.round((mills * quantity) / 10);
export const estimateCents = (items: QuoteItem[]) =>
  items.reduce(
    (sum, item) => sum + lineCents(item.estimateMills, item.quantity),
    0,
  );
export const isExpired = (
  quote: Pick<Quote, "status" | "expiresAt">,
  now = new Date(),
) => quote.status === "quoted" && !!quote.expiresAt && quote.expiresAt <= now;

/** Reads "1,234.50" as a whole number of cents (2 places) or mills (3). */
export function parseDollars(text: string, places: 2 | 3): number | null {
  const match = /^\$?(\d{1,8}|\d{1,3}(?:,\d{3})+)(?:\.(\d+))?$/.exec(
    text.trim(),
  );
  const decimals = match?.[2] ?? "";
  if (!match || decimals.length > places) return null;
  return Number(match[1].replaceAll(",", "") + decimals.padEnd(places, "0"));
}

/** Prices a buyer's cart from our own catalog. Null if any line is invalid. */
export function priceRequest(
  products: Product[],
  cart: unknown,
): { items: Omit<QuoteItem, "finalMills">[]; includesSample: boolean } | null {
  if (!validItems(cart) || !cart.length) return null;
  if (!cart.every((item) => canOrder(products, item))) return null;
  const lines = cart.filter((item: CartItem) => item.sku !== SAMPLE_SKU);
  return {
    includesSample: lines.length < cart.length,
    items: lines.map(({ sku, qty }) => {
      const product = findProduct(products, sku)!;
      return {
        sku,
        name: product.shortName,
        quantity: qty,
        estimateMills: Math.round(unitPrice(product, qty) * 1000),
      };
    }),
  };
}

export function readOffer(
  data: FormData,
  items: Pick<QuoteItem, "sku" | "name">[],
  now = new Date(),
): Offer | { error: string } {
  const text = (key: string) => String(data.get(key) ?? "").trim();
  const prices = new Map<string, number>();
  for (const item of items) {
    const mills = parseDollars(text(`price-${item.sku}`), 3);
    if (!mills)
      return {
        error: `Enter a price above $0 for ${item.name}, with up to 3 decimals.`,
      };
    prices.set(item.sku, mills);
  }
  // A request for only a sample kit always ships free.
  const freightCents = items.length ? parseDollars(text("freight"), 2) : 0;
  if (freightCents === null)
    return { error: "Enter the freight cost. Use 0 if it is free." };
  const days = Number(text("days") || QUOTE_DAYS);
  if (!Number.isInteger(days) || days < 1 || days > 90)
    return { error: "Enter how many days the quote is valid, from 1 to 90." };
  const message = text("message");
  if (message.length > 2000)
    return { error: "Keep the message under 2,000 characters." };
  const expiresAt = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  return { prices, freightCents, expiresAt, message };
}
