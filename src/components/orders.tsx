"use client";
import { useStore } from "@/state/store";
import { count, findProduct, money, SAMPLE_SKU } from "@/lib/catalog";
export function Orders() {
  const { orders, user, addItem, reorder, ready } = useStore();
  return (
    <section className="min-h-[80vh] bg-slate-50/50 py-12">
      <div className="page-width">
        <div className="mb-8">
          <span className="text-xs font-bold tracking-wider text-sky-600 uppercase">
            Corporate Procurement Ledger
          </span>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
            Order Again
          </h1>
          <p className="mt-3 text-slate-600">
            Quickly reload a previous purchase order or reorder individual SKUs.
          </p>
          <p className="mt-3 text-sm font-medium text-sky-700">
            {user
              ? `${user.company} (${user.name})`
              : "Guest Enterprise Preview"}{" "}
            • Sample history and browser-local drafts
          </p>
        </div>
        <div className="space-y-6">
          {orders.map((order) => (
            <article
              key={order.poNumber}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-5 border-b border-slate-200 bg-sky-50/70 px-6 py-5">
                <div className="flex flex-wrap items-center gap-5 sm:gap-8">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase">
                      Purchase Order
                    </p>
                    <h2 className="mt-1 font-mono text-sm font-extrabold">
                      {order.poNumber}
                    </h2>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase">
                      Order Date
                    </p>
                    <p className="mt-1 text-sm font-semibold">{order.date}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase">
                      Delivery Hub
                    </p>
                    <p className="mt-1 max-w-xs text-sm">{order.destination}</p>
                  </div>
                  <span className="rounded-full border border-sky-200 bg-white px-3 py-1 text-xs font-bold text-sky-700">
                    {order.status}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-xs text-slate-500">Saved PO Total</p>
                    <p className="font-extrabold text-sky-700">
                      {money(order.total)}
                    </p>
                  </div>
                  <button
                    disabled={!ready}
                    onClick={() => reorder(order)}
                    className="primary-button text-xs"
                  >
                    Reorder Entire PO
                  </button>
                </div>
              </div>
              <div className="px-6 py-2">
                {order.items.map((item) => {
                  const p = findProduct(item.sku);
                  return (
                    <div
                      key={item.sku}
                      className="flex flex-col justify-between gap-3 border-b border-slate-100 py-4 last:border-b-0 sm:flex-row sm:items-center"
                    >
                      <div>
                        <span className="font-mono text-xs font-bold text-sky-700">
                          {item.sku}
                        </span>
                        <h3 className="mt-1 text-sm font-bold">
                          {item.sku === SAMPLE_SKU
                            ? "KorPack R&D Physical Sample Pack"
                            : p?.name}
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          Ordered: {count(item.qty)}{" "}
                          {item.sku === SAMPLE_SKU ? "kit" : "pcs"}
                          {p ? ` • Neck: ${p.neck}` : ""}
                        </p>
                      </div>
                      <button
                        disabled={!ready}
                        className="secondary-button text-xs"
                        onClick={() => addItem(item.sku, item.qty)}
                      >
                        + Reorder SKU
                      </button>
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
        <p className="mt-6 text-sm text-slate-500">
          Reorders use current demo prices. Saved totals include the selected
          freight estimate; no orders are transmitted.
        </p>
      </div>
    </section>
  );
}
