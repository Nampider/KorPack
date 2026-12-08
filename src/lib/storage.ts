import {
  findProduct,
  isValidQuantity,
  SAMPLE_SKU,
  type CartItem,
  type Order,
  type FreightTerm,
} from "./catalog";
export const STORAGE_KEY = "korpack.demo.v1";
export interface SavedState {
  cart: CartItem[];
  orders: Order[];
  freight: FreightTerm;
}
const record = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);
function validItems(value: unknown): value is CartItem[] {
  if (!Array.isArray(value) || value.length > 100) return false;
  const seen = new Set<string>();
  return value.every((item) => {
    if (
      !record(item) ||
      typeof item.sku !== "string" ||
      typeof item.qty !== "number" ||
      seen.has(item.sku)
    )
      return false;
    seen.add(item.sku);
    const product = findProduct(item.sku);
    return item.sku === SAMPLE_SKU
      ? item.qty === 1
      : !!product && isValidQuantity(product, item.qty);
  });
}
function validOrder(value: unknown): value is Order {
  return (
    record(value) &&
    ["poNumber", "date", "status", "destination"].every(
      (key) =>
        typeof value[key] === "string" && (value[key] as string).length <= 500,
    ) &&
    validItems(value.items) &&
    value.items.length > 0 &&
    (value.freight === "FOB Busan" || value.freight === "DDP Los Angeles") &&
    typeof value.total === "number" &&
    Number.isFinite(value.total) &&
    value.total >= 0
  );
}
export function parseSavedState(raw: string | null): SavedState | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (
      !record(value) ||
      !validItems(value.cart) ||
      !Array.isArray(value.orders) ||
      value.orders.length > 100 ||
      !value.orders.every(validOrder) ||
      (value.freight !== "FOB Busan" && value.freight !== "DDP Los Angeles")
    )
      return null;
    return value as unknown as SavedState;
  } catch {
    return null;
  }
}
