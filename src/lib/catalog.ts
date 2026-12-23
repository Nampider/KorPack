export interface PriceTier {
  min: number;
  price: number;
}
export interface Product {
  id: string;
  name: string;
  shortName: string;
  category: string;
  material: string;
  neck: string;
  capacity: string;
  moq: number;
  caseQty: number;
  palletCases: number;
  leadTime: string;
  featured: boolean;
  badge: string;
  description: string;
  tiers: PriceTier[];
  svgType: string;
}
export interface CartItem {
  sku: string;
  qty: number;
}
export const SAMPLE_SKU = "KP-SAMPLE-KIT";
export const findProduct = (products: Product[], sku: string) =>
  products.find((p) => p.id === sku);
export const money = (amount: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    amount,
  );
export const neckLabel = (product: Product) =>
  product.neck === "Wide-Mouth" ? "Wide mouth" : `${product.neck} neck`;
export const unitPriceLabel = (amount: number) => `$${amount.toFixed(3)}`;
export const count = (amount: number) => amount.toLocaleString("en-US");

export function isValidQuantity(product: Product, qty: number) {
  return Number.isSafeInteger(qty) && qty >= product.moq && qty <= 10_000_000;
}
export function unitPrice(product: Product, qty: number) {
  // The highest tier remains applicable above its reference-table upper bound.
  return (
    [...product.tiers].reverse().find((tier) => qty >= tier.min)?.price ??
    product.tiers[0].price
  );
}
export function lineTotal(product: Product, qty: number) {
  // Prices are in thousandths of a dollar; round once at the line's cent boundary.
  return (
    Math.round((Math.round(unitPrice(product, qty) * 1000) * qty) / 10) / 100
  );
}
export function palletsFor(product: Product, qty: number) {
  return Math.ceil(Math.ceil(qty / product.caseQty) / product.palletCases);
}
export function cartTotals(products: Product[], items: CartItem[]) {
  let subtotalCents = 0,
    savingsCents = 0,
    units = 0,
    pallets = 0;
  for (const item of items) {
    if (item.sku === SAMPLE_SKU) continue;
    const product = findProduct(products, item.sku);
    if (!product) continue;
    const cents = Math.round(lineTotal(product, item.qty) * 100);
    subtotalCents += cents;
    savingsCents +=
      Math.round((Math.round(product.tiers[0].price * 1000) * item.qty) / 10) -
      cents;
    units += item.qty;
    pallets += palletsFor(product, item.qty);
  }
  return {
    subtotal: subtotalCents / 100,
    savings: savingsCents / 100,
    units,
    pallets,
  };
}
export function addCartItem(
  products: Product[],
  cart: CartItem[],
  sku: string,
  qty: number,
): CartItem[] {
  if (sku === SAMPLE_SKU)
    return cart.some((item) => item.sku === sku)
      ? cart
      : [...cart, { sku, qty: 1 }];
  const product = findProduct(products, sku);
  if (!product) throw new Error("This item is no longer available.");
  if (!isValidQuantity(product, qty))
    throw new Error(
      "Enter a whole quantity at or above the minimum order (maximum 10 million).",
    );
  const existing = cart.find((item) => item.sku === sku);
  if (existing && !isValidQuantity(product, existing.qty + qty))
    throw new Error("Maximum quantity is 10 million units per SKU.");
  return existing
    ? cart.map((item) =>
        item.sku === sku ? { sku, qty: item.qty + qty } : item,
      )
    : [...cart, { sku, qty }];
}

const record = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);
/** Checks the shape only. Use canOrder to check against the catalog. */
export function validItems(value: unknown): value is CartItem[] {
  if (!Array.isArray(value) || value.length > 100) return false;
  const seen = new Set<string>();
  return value.every((item) => {
    if (
      !record(item) ||
      typeof item.sku !== "string" ||
      typeof item.qty !== "number" ||
      !Number.isSafeInteger(item.qty) ||
      item.qty < 1 ||
      seen.has(item.sku)
    )
      return false;
    seen.add(item.sku);
    return item.sku !== SAMPLE_SKU || item.qty === 1;
  });
}
export function canOrder(products: Product[], item: CartItem) {
  if (item.sku === SAMPLE_SKU) return true;
  const product = findProduct(products, item.sku);
  return !!product && isValidQuantity(product, item.qty);
}
