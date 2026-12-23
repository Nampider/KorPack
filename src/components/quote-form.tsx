"use client";
import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { requestQuote } from "@/app/quotes/actions";
import {
  cartTotals,
  count,
  findProduct,
  lineTotal,
  money,
} from "@/lib/catalog";
import { useStore } from "@/state/store";

export function QuoteForm({ address }: { address: string }) {
  const { products, cart, ready, clearCart, notify } = useStore();
  const [deliveryAddress, setDeliveryAddress] = useState(address);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  // Reused if sending fails, so a retry never creates a second request.
  const requestId = useRef<string | null>(null);
  const router = useRouter();
  const totals = cartTotals(products, cart);

  if (!ready) return null;
  if (!cart.length)
    return (
      <>
        <p className="mt-4 text-slate-600">Your order is empty.</p>
        <Link href="/#items" className="primary-button mt-4">
          See items
        </Link>
      </>
    );
  return (
    <form
      className="mt-6 space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        setError("");
        requestId.current ??= crypto.randomUUID();
        const id = requestId.current;
        startTransition(async () => {
          try {
            const result = await requestQuote({
              id,
              cart,
              deliveryAddress,
              notes,
            });
            if ("error" in result) return setError(result.error);
            clearCart();
            notify(`Request Q-${result.number} sent.`);
            router.push("/quotes");
          } catch {
            setError("We couldn’t send your request. Please try again.");
          }
        });
      }}
    >
      <div>
        <ul className="divide-y divide-slate-200 border-y border-slate-200 tabular-nums">
          {cart.map((item) => {
            const product = findProduct(products, item.sku);
            return (
              <li key={item.sku} className="flex justify-between gap-4 py-3">
                <span>
                  {product
                    ? `${count(item.qty)} × ${product.shortName}`
                    : "Sample kit"}
                </span>
                <span className="font-semibold">
                  {product ? money(lineTotal(product, item.qty)) : "Free"}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 flex justify-between text-lg font-bold tabular-nums">
          <span>Estimated total</span>
          <span>{money(totals.subtotal)}</span>
        </p>
        <p className="mt-1 text-sm text-slate-600">
          {totals.units
            ? "Freight is not included. For large orders, we’ll agree the delivery method with you."
            : "Sample kits are free, including shipping."}
        </p>
      </div>
      <div>
        <label className="field-label" htmlFor="delivery-address">
          Delivery address, including country
        </label>
        <textarea
          id="delivery-address"
          className="field"
          rows={3}
          required
          maxLength={500}
          value={deliveryAddress}
          onChange={(event) => setDeliveryAddress(event.target.value)}
        />
      </div>
      <div>
        <label className="field-label" htmlFor="notes">
          Notes (optional)
        </label>
        <textarea
          id="notes"
          className="field"
          rows={3}
          maxLength={2000}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Delivery dates, custom printing or anything else we should know"
        />
      </div>
      {error && (
        <p role="alert" className="text-sm font-medium text-rose-600">
          {error}
        </p>
      )}
      <button className="primary-button" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send request"}
      </button>
      <p className="text-sm text-slate-600">
        We’ll review your request and reply by email. You don’t pay anything
        now.
      </p>
    </form>
  );
}
