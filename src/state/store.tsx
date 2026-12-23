"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  addCartItem,
  findProduct,
  isValidQuantity,
  SAMPLE_SKU,
  type CartItem,
  type Product,
} from "@/lib/catalog";
import { parseSavedCart, STORAGE_KEY } from "@/lib/storage";

/** The signed-in buyer. Company is null until they fill in its details. */
export interface Buyer {
  company: string | null;
  isAdmin: boolean;
}
interface Store {
  products: Product[];
  cart: CartItem[];
  ready: boolean;
  buyer: Buyer | null;
  cartOpen: boolean;
  selectedProduct: Product | null;
  toast: string;
  search: string;
  setSearch: (value: string) => void;
  setCartOpen: (open: boolean) => void;
  setSelectedProduct: (product: Product | null) => void;
  notify: (message: string) => void;
  addItem: (sku: string, qty: number) => void;
  removeItem: (sku: string) => void;
  changeQuantity: (sku: string, delta: number) => void;
  clearCart: () => void;
  reorder: (items: CartItem[]) => void;
}
const Context = createContext<Store | null>(null);
export function StoreProvider({
  products,
  buyer,
  children,
}: {
  products: Product[];
  buyer: Buyer | null;
  children: ReactNode;
}) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [toast, setToast] = useState("");
  const [search, setSearch] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function notify(message: string) {
    setToast(message);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 4500);
  }
  useEffect(() => {
    try {
      setCart(parseSavedCart(products, localStorage.getItem(STORAGE_KEY)));
    } catch {
      /* Storage may be disabled; the cart still works in memory. */
    }
    setReady(true);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
    // Load once: the catalog is fixed for the life of the page.
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ cart }));
    } catch {
      notify(
        "Browser storage is unavailable. Changes will last for this visit only.",
      );
    }
  }, [cart, ready]);
  function addItem(sku: string, qty: number) {
    if (!ready) return;
    try {
      setCart(addCartItem(products, cart, sku, qty));
      notify(
        sku === SAMPLE_SKU
          ? "Added a free sample kit to your order."
          : `Added ${qty.toLocaleString("en-US")} × ${findProduct(products, sku)?.shortName ?? sku} to your order.`,
      );
    } catch (error) {
      notify((error as Error).message);
    }
  }
  function removeItem(sku: string) {
    setCart((items) => items.filter((item) => item.sku !== sku));
  }
  function changeQuantity(sku: string, delta: number) {
    const item = cart.find((item) => item.sku === sku);
    const product = findProduct(products, sku);
    if (!item || !product) return;
    const qty = item.qty + delta;
    if (qty < product.moq) {
      notify(
        `Minimum order is ${product.moq.toLocaleString("en-US")} units. Use Remove to delete this item.`,
      );
      return;
    }
    if (!isValidQuantity(product, qty)) {
      notify("Maximum quantity is 10 million units.");
      return;
    }
    setCart((items) =>
      items.map((item) => (item.sku === sku ? { ...item, qty } : item)),
    );
  }
  function reorder(items: CartItem[]) {
    let next = cart;
    let skipped = 0;
    for (const item of items)
      try {
        next = addCartItem(products, next, item.sku, item.qty);
      } catch {
        skipped++;
      }
    setCart(next);
    setCartOpen(true);
    notify(
      skipped
        ? `${skipped} of these items can no longer be ordered in that quantity.`
        : "Added these items at current prices.",
    );
  }
  return (
    <Context.Provider
      value={{
        products,
        cart,
        ready,
        buyer,
        cartOpen,
        selectedProduct,
        toast,
        search,
        setSearch,
        setCartOpen,
        setSelectedProduct,
        notify,
        addItem,
        removeItem,
        changeQuantity,
        clearCart: () => setCart([]),
        reorder,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useStore() {
  const store = useContext(Context);
  if (!store) throw new Error("StoreProvider is required.");
  return store;
}
