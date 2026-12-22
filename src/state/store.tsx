"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import seedOrders from "@/data/orders.json";
import {
  addCartItem,
  cartTotals,
  findProduct,
  isValidQuantity,
  SAMPLE_SKU,
  type CartItem,
  type FreightTerm,
  type Order,
  type Product,
} from "@/lib/catalog";
import { parseSavedState, STORAGE_KEY } from "@/lib/storage";

interface Buyer {
  name: string;
  company: string;
  email: string;
}
interface Store {
  cart: CartItem[];
  orders: Order[];
  freight: FreightTerm;
  ready: boolean;
  user: Buyer | null;
  cartOpen: boolean;
  selectedProduct: Product | null;
  toast: string;
  search: string;
  setSearch: (value: string) => void;
  setFreight: (value: FreightTerm) => void;
  setUser: (user: Buyer | null) => void;
  setCartOpen: (open: boolean) => void;
  setSelectedProduct: (product: Product | null) => void;
  notify: (message: string) => void;
  addItem: (sku: string, qty: number) => void;
  removeItem: (sku: string) => void;
  changeQuantity: (sku: string, delta: number) => void;
  saveOrder: () => void;
  reorder: (order: Order) => void;
}
const Context = createContext<Store | null>(null);
const initialOrders: Order[] = seedOrders.map((order) => ({
  ...order,
  freight: "FOB Busan",
  total: cartTotals(order.items, "FOB Busan").total,
}));
export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [freight, setFreight] = useState<FreightTerm>("FOB Busan");
  const [user, setUser] = useState<Buyer | null>(null);
  const [ready, setReady] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [toast, setToast] = useState("");
  const [search, setSearch] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const router = useRouter();
  function notify(message: string) {
    setToast(message);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 4500);
  }
  useEffect(() => {
    try {
      const saved = parseSavedState(localStorage.getItem(STORAGE_KEY));
      if (saved) {
        setCart(saved.cart);
        setOrders(saved.orders);
        setFreight(saved.freight);
      }
    } catch {
      /* Storage may be disabled; the demo still works in memory. */
    }
    setReady(true);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ cart, orders, freight }),
      );
    } catch {
      notify(
        "Browser storage is unavailable. Changes will last for this visit only.",
      );
    }
  }, [cart, orders, freight, ready]);
  function addItem(sku: string, qty: number) {
    if (!ready) return;
    try {
      setCart(addCartItem(cart, sku, qty));
      notify(
        sku === SAMPLE_SKU
          ? "Added a free sample kit to your order."
          : `Added ${qty.toLocaleString("en-US")} × ${findProduct(sku)?.shortName ?? sku} to your order.`,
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
    const product = findProduct(sku);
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
  function saveOrder() {
    if (!cart.length || !ready) return;
    const order: Order = {
      poNumber: `DEMO-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      }),
      status: "Demo draft • not submitted",
      destination: `${user?.company ?? "Guest buyer"} — ${freight}`,
      items: cart.map((item) => ({ ...item })),
      freight,
      total: cartTotals(cart, freight).total,
    };
    setOrders((previous) => [order, ...previous].slice(0, 100));
    setCart([]);
    setCartOpen(false);
    router.push("/orders");
    notify("Order saved in this browser. Nothing was sent to KorPack.");
  }
  function reorder(order: Order) {
    try {
      let next = cart;
      for (const item of order.items)
        next = addCartItem(next, item.sku, item.qty);
      setCart(next);
      setCartOpen(true);
      notify("Added your past items at current prices.");
    } catch (error) {
      notify((error as Error).message);
    }
  }
  return (
    <Context.Provider
      value={{
        cart,
        orders,
        freight,
        ready,
        user,
        cartOpen,
        selectedProduct,
        toast,
        search,
        setSearch,
        setFreight,
        setUser,
        setCartOpen,
        setSelectedProduct,
        notify,
        addItem,
        removeItem,
        changeQuantity,
        saveOrder,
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
