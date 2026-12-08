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
          : "fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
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
      className="rounded-xl p-2 text-xl text-slate-500 hover:bg-white"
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
    <>
      <div className="flex items-center justify-between bg-[#F4F9FE] px-7 py-5">
        <div className="flex items-center gap-3">
          <span className="rounded-lg bg-sky-600 px-3 py-1 font-mono text-xs font-bold text-white">
            {product.id}
          </span>
          <span className="text-sm font-semibold text-sky-800">
            {product.category}
          </span>
        </div>
        <CloseButton close={close} />
      </div>
      <div className="space-y-6 p-7 sm:p-8">
        <div className="grid gap-6 sm:grid-cols-[180px_1fr]">
          <div className="rounded-2xl bg-sky-50 p-4">
            <ProductImage product={product} large />
          </div>
          <div>
            <h2 className="text-2xl font-bold">{product.name}</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {product.description}
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              {[
                ["Material", product.material],
                ["Neck size", product.neck],
                ["Case quantity", `${count(product.caseQty)} pcs`],
                ["Lead time", product.leadTime],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-slate-500">{label}</dt>
                  <dd className="mt-1 font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <caption className="bg-sky-50 px-4 py-3 text-left font-bold text-sky-800">
              Volume pricing • demo estimates
            </caption>
            <thead>
              <tr className="bg-slate-50 text-slate-500">
                <th className="p-3">Quantity</th>
                <th className="p-3">Unit price</th>
                <th className="p-3">Savings</th>
              </tr>
            </thead>
            <tbody>
              {product.tiers.map((tier, index) => (
                <tr className="border-t border-slate-100" key={tier.min}>
                  <td className="p-3 font-mono">
                    {count(tier.min)}
                    {index === product.tiers.length - 1
                      ? "+"
                      : `–${count(tier.max)}`}
                  </td>
                  <td className="p-3 font-bold text-sky-700">
                    {unitPriceLabel(tier.price)}
                  </td>
                  <td className="p-3">
                    {Math.round(
                      (1 - tier.price / product.tiers[0].price) * 100,
                    )}
                    %
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (isValidQuantity(product, Number(qty))) {
              addItem(product.id, Number(qty));
              close();
            }
          }}
          className="flex flex-wrap items-end gap-3"
        >
          <div>
            <label className="field-label" htmlFor="lot-qty">
              Quantity (min. {count(product.moq)})
            </label>
            <input
              autoFocus
              id="lot-qty"
              className="field max-w-52"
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
            className="primary-button flex-grow"
            type="submit"
          >
            Add Bulk Lot to PO
          </button>
        </form>
      </div>
    </>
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
        title="Product specifications"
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
        title="Bulk Purchase Order"
        drawer
      >
        <div className="flex items-center justify-between bg-[#F4F9FE] px-6 py-5">
          <div>
            <h2 className="text-lg font-extrabold">Bulk Purchase Order</h2>
            <p className="mt-1 text-xs text-slate-500">
              Draft PO • Volume discounts apply by SKU
            </p>
          </div>
          <CloseButton close={() => store.setCartOpen(false)} />
        </div>
        <div className="min-h-0 flex-grow space-y-4 overflow-y-auto p-6">
          {!cart.length && (
            <div className="space-y-4 py-12 text-center">
              <h3 className="text-lg font-bold">Your Bulk Order is Empty</h3>
              <p className="text-sm text-slate-500">
                Browse wholesale products or load a previous PO.
              </p>
              <Link
                href="/catalog"
                className="primary-button"
                onClick={() => store.setCartOpen(false)}
              >
                Browse Wholesale Catalog
              </Link>
            </div>
          )}
          {cart.map((item) => {
            if (item.sku === SAMPLE_SKU)
              return (
                <div
                  key={item.sku}
                  className="space-y-2 rounded-xl border border-sky-200 bg-sky-50 p-4"
                >
                  <h3 className="font-bold">
                    KorPack R&amp;D Physical Sample Pack
                  </h3>
                  <p className="text-sm text-emerald-700">
                    $0.00 • Complimentary sample
                  </p>
                  <button
                    className="text-sm text-slate-500 underline"
                    onClick={() => store.removeItem(item.sku)}
                  >
                    Remove sample kit
                  </button>
                </div>
              );
            const p = findProduct(item.sku)!;
            return (
              <div
                key={item.sku}
                className="space-y-3 rounded-xl border border-slate-200 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-bold text-sky-700">
                      {p.id} • {p.neck}
                    </span>
                    <h3 className="mt-1 text-sm font-bold">{p.name}</h3>
                  </div>
                  <button
                    aria-label={`Remove ${p.id}`}
                    className="p-1 text-sm text-slate-500 hover:text-rose-600"
                    onClick={() => store.removeItem(p.id)}
                  >
                    ✕
                  </button>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-50 p-3 text-sm">
                  <span className="text-sky-700">
                    {unitPriceLabel(unitPrice(p, item.qty))}/pc
                  </span>
                  <strong>{money(lineTotal(p, item.qty))}</strong>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <button
                    aria-label={`Decrease ${p.id} by 5000`}
                    className="rounded-lg border border-slate-200 p-2 text-xs"
                    onClick={() => store.changeQuantity(p.id, -5000)}
                  >
                    −5k
                  </button>
                  <span className="font-mono text-sm font-bold">
                    {count(item.qty)} pcs
                  </span>
                  <button
                    aria-label={`Increase ${p.id} by 5000`}
                    className="rounded-lg border border-slate-200 p-2 text-xs"
                    onClick={() => store.changeQuantity(p.id, 5000)}
                  >
                    +5k
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <div className="space-y-3 border-t border-slate-100 bg-slate-50 p-5 sm:p-6">
          <label className="field-label" htmlFor="freight">
            Freight Terms
          </label>
          <select
            id="freight"
            value={freight}
            className="field"
            onChange={(event) =>
              store.setFreight(event.target.value as FreightTerm)
            }
          >
            <option value="FOB Busan">FOB Busan Port (freight excluded)</option>
            <option value="DDP Los Angeles">
              DDP LA (+$420 flat demo estimate)
            </option>
          </select>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt>Total units / pallets</dt>
              <dd className="font-mono">
                {count(totals.units)} pcs / {totals.pallets}
              </dd>
            </div>
            <div className="flex justify-between text-sky-700">
              <dt>Volume savings</dt>
              <dd>−{money(totals.savings)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Estimated freight</dt>
              <dd>{money(totals.shipping)}</dd>
            </div>
            <div className="flex justify-between text-lg font-extrabold">
              <dt>Estimated PO Total</dt>
              <dd className="text-sky-700">{money(totals.total)}</dd>
            </div>
          </dl>
          <button
            className="primary-button w-full"
            disabled={!cart.length || !store.ready}
            onClick={store.saveOrder}
          >
            Save Demo Purchase Order
          </button>
          <p className="text-center text-xs text-slate-500">
            Saved in this browser only. No payment or order is sent.
          </p>
        </div>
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
