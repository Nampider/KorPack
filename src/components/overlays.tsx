"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useStore } from "@/state/store";
import {
  cartTotals,
  count,
  findProduct,
  isValidQuantity,
  lineTotal,
  money,
  SAMPLE_SKU,
  unitPrice,
  unitPriceLabel,
  type FreightTerm,
  type Product,
} from "@/lib/catalog";
import { ProductImage } from "./products";

function Dialog({
  open,
  close,
  title,
  drawer = false,
  children,
}: {
  open: boolean;
  close: () => void;
  title: string;
  drawer?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    const previous = document.activeElement as HTMLElement | null;
    dialog.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className={
        drawer
          ? "fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-full max-w-lg bg-white shadow-2xl"
          : "fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
      }
    >
      <div className={drawer ? "flex h-full flex-col" : ""}>{children}</div>
    </dialog>
  );
}
function CloseButton({ close }: { close: () => void }) {
  return (
    <button
      onClick={close}
      aria-label="Close dialog"
      className="rounded-xl p-2 text-xl text-slate-500 hover:bg-slate-100"
    >
      ✕
    </button>
  );
}
function ProductDetails({
  product,
  close,
}: {
  product: Product;
  close: () => void;
}) {
  const [qty, setQty] = useState(String(product.moq));
  const { addItem, ready } = useStore();
  return (
    <div className="p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="shrink-0">
            <ProductImage product={product} size={72} />
          </div>
          <div>
            <h2 className="text-xl font-bold">{product.shortName}</h2>
            <p className="font-mono text-sm text-slate-600">{product.id}</p>
          </div>
        </div>
        <CloseButton close={close} />
      </div>
      <dl className="mt-6 space-y-2 text-sm">
        {[
          ["Full name", product.name],
          ["Size", product.capacity],
          ["Neck", product.neck],
          ["Material", product.material],
          ["Per case", count(product.caseQty)],
          ["Lead time", product.leadTime],
        ].map(([label, value]) => (
          <div key={label} className="grid grid-cols-[90px_1fr] gap-4">
            <dt className="text-slate-600">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <table className="mt-6 w-full text-left text-sm tabular-nums">
        <thead>
          <tr className="text-slate-600">
            <th className="py-2 font-medium">Quantity</th>
            <th className="py-2 text-right font-medium">Price each</th>
          </tr>
        </thead>
        <tbody>
          {product.tiers.map((tier) => (
            <tr className="border-t border-slate-200" key={tier.min}>
              <td className="py-2">{count(tier.min)}+</td>
              <td className="py-2 text-right font-semibold">
                {unitPriceLabel(tier.price)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (isValidQuantity(product, Number(qty))) {
            addItem(product.id, Number(qty));
            close();
          }
        }}
        className="mt-6 flex flex-wrap items-end gap-3"
      >
        <div className="flex-grow">
          <label className="field-label" htmlFor="lot-qty">
            Quantity (min. {count(product.moq)})
          </label>
          <input
            autoFocus
            id="lot-qty"
            className="field"
            type="number"
            min={product.moq}
            max={10000000}
            step={1}
            required
            value={qty}
            onChange={(event) => setQty(event.target.value)}
          />
        </div>
        <button
          disabled={!ready}
          className="primary-button py-3.5"
          type="submit"
        >
          Add to order
        </button>
      </form>
    </div>
  );
}
export function Overlays() {
  const store = useStore();
  const { cart, freight, cartOpen, selectedProduct, toast } = store;
  const totals = cartTotals(cart, freight);
  return (
    <>
      <Dialog
        open={!!selectedProduct}
        close={() => store.setSelectedProduct(null)}
        title="Item details"
      >
        {selectedProduct && (
          <ProductDetails
            key={selectedProduct.id}
            product={selectedProduct}
            close={() => store.setSelectedProduct(null)}
          />
        )}
      </Dialog>
      <Dialog
        open={cartOpen}
        close={() => store.setCartOpen(false)}
        title="Your order"
        drawer
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-xl font-bold">Your order</h2>
          <CloseButton close={() => store.setCartOpen(false)} />
        </div>
        <div className="min-h-0 flex-grow overflow-y-auto px-6">
          {!cart.length && (
            <div className="py-10">
              <p className="text-slate-600">Your order is empty.</p>
              <Link
                href="/#items"
                className="primary-button mt-4"
                onClick={() => store.setCartOpen(false)}
              >
                See items
              </Link>
            </div>
          )}
          <ul className="divide-y divide-slate-200">
            {cart.map((item) => {
              const p = findProduct(item.sku);
              const name =
                item.sku === SAMPLE_SKU
                  ? "Sample kit"
                  : (p?.shortName ?? item.sku);
              return (
                <li key={item.sku} className="space-y-3 py-5">
                  <div className="flex justify-between gap-4 font-semibold">
                    <h3>{name}</h3>
                    <span className="tabular-nums">
                      {p ? money(lineTotal(p, item.qty)) : "Free"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4 text-sm">
                    {p ? (
                      <div className="flex items-center gap-3 tabular-nums">
                        <button
                          aria-label={`Remove 5,000 from ${name}`}
                          className="h-10 w-10 rounded-lg border border-slate-200 text-lg hover:bg-sky-50"
                          onClick={() => store.changeQuantity(p.id, -5000)}
                        >
                          −
                        </button>
                        <span>{count(item.qty)}</span>
                        <button
                          aria-label={`Add 5,000 to ${name}`}
                          className="h-10 w-10 rounded-lg border border-slate-200 text-lg hover:bg-sky-50"
                          onClick={() => store.changeQuantity(p.id, 5000)}
                        >
                          +
                        </button>
                        <span className="text-slate-600">
                          {unitPriceLabel(unitPrice(p, item.qty))} each
                        </span>
                      </div>
                    ) : (
                      <span />
                    )}
                    <button
                      aria-label={`Remove ${name}`}
                      className="py-2 text-slate-600 underline hover:text-rose-600"
                      onClick={() => store.removeItem(item.sku)}
                    >
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        {cart.length > 0 && (
          <div className="space-y-4 border-t border-slate-200 p-6">
            <div>
              <label className="field-label" htmlFor="freight">
                Delivery
              </label>
              <select
                id="freight"
                value={freight}
                className="field"
                onChange={(event) =>
                  store.setFreight(event.target.value as FreightTerm)
                }
              >
                <option value="FOB Busan">
                  Busan port (FOB), freight not included
                </option>
                <option value="DDP Los Angeles">
                  Los Angeles (DDP), $420 estimate
                </option>
              </select>
            </div>
            <div className="flex justify-between text-xl font-bold tabular-nums">
              <span>Total</span>
              <span>{money(totals.total)}</span>
            </div>
            <button
              className="primary-button w-full"
              disabled={!store.ready}
              onClick={store.saveOrder}
            >
              Save order
            </button>
            <p className="text-center text-sm text-slate-600">
              Saved in this browser only. Nothing is sent.
            </p>
          </div>
        )}
      </Dialog>
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={
          toast
            ? "fixed right-4 bottom-5 left-4 z-[60] rounded-xl bg-slate-900 px-5 py-3 text-sm text-white shadow-xl sm:left-auto sm:max-w-md"
            : "sr-only"
        }
      >
        {toast}
      </div>
    </>
  );
}
