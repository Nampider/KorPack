"use client";
import { useStore } from "@/state/store";
import { count, findProduct, money, SAMPLE_SKU } from "@/lib/catalog";
export function Orders() {
  const { orders, reorder, ready } = useStore();
  return (
    <section className="py-10 sm:py-14">
      <div className="page-width">
        <h1 className="page-title">Past orders</h1>
        <p className="mt-2 text-slate-600">
          Order the same items again at current prices.
        </p>
        <ul className="mt-6 divide-y divide-slate-200">
          {orders.map((order) => (
            <li
              key={order.poNumber}
              className="grid gap-4 py-6 md:grid-cols-[1fr_1.3fr_auto] md:gap-10"
            >
              <div>
                <h2 className="font-semibold">{order.date}</h2>
                <p className="text-sm text-slate-600">
                  <span className="font-mono">{order.poNumber}</span>
                  <br />
                  {order.status}
                  <br />
                  {order.destination}
                </p>
              </div>
              <ul className="space-y-1 tabular-nums">
                {order.items.map((item) => (
                  <li key={item.sku}>
                    {item.sku === SAMPLE_SKU
                      ? "Sample kit"
                      : `${count(item.qty)} × ${findProduct(item.sku)?.shortName ?? item.sku}`}
                  </li>
                ))}
              </ul>
              <div className="flex items-center justify-between gap-8 self-start">
                <p className="text-lg font-bold tabular-nums">
                  {money(order.total)}
                </p>
                <button
                  disabled={!ready}
                  onClick={() => reorder(order)}
                  aria-label={`Order again: ${order.poNumber}`}
                  className="secondary-button text-sky-700"
                >
                  Order again
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
