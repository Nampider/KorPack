import { canOrder, validItems, type CartItem, type Product } from "./catalog";
export const STORAGE_KEY = "korpack.demo.v1";

/** Reads the saved cart, dropping lines the current catalog no longer allows. */
export function parseSavedCart(
  products: Product[],
  raw: string | null,
): CartItem[] {
  if (!raw) return [];
  try {
    const cart: unknown = JSON.parse(raw)?.cart;
    return validItems(cart)
      ? cart.filter((item) => canOrder(products, item))
      : [];
  } catch {
    return [];
  }
}
