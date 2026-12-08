"use client";
import { useState } from "react";
import Image from "next/image";
import {
  count,
  money,
  unitPriceLabel,
  products,
  unitPrice,
  lineTotal,
  palletsFor,
  type Product,
} from "@/lib/catalog";
import { useStore } from "@/state/store";

export function ProductImage({
  product,
  large = false,
}: {
  product: Product;
  large?: boolean;
}) {
  return (
    <Image
      src={`/products/${product.svgType}.svg`}
      alt={`${product.category} illustration`}
      width={large ? 180 : 110}
      height={large ? 180 : 110}
      className="mx-auto transition-transform duration-300 group-hover:scale-105"
    />
  );
}
export function ProductCard({ product }: { product: Product }) {
  const { addItem, setSelectedProduct, ready } = useStore();
  const best = product.tiers[product.tiers.length - 1];
  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs transition-all hover:border-slate-300 hover:shadow-md">
      <div>
        <button
          onClick={() => setSelectedProduct(product)}
          className="block w-full bg-[#F4F9FE] p-7 text-left"
          aria-label={`View specifications for ${product.name}`}
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-lg bg-white px-2.5 py-1 font-mono text-xs font-bold text-sky-700 shadow-2xs">
              {product.id}
            </span>
            <span className="text-xs text-slate-500">{product.category}</span>
          </div>
          <div className="py-3">
            <ProductImage product={product} />
          </div>
        </button>
        <div className="space-y-5 p-6 sm:p-7">
          <div>
            <h3 className="text-lg leading-snug font-bold text-slate-900 group-hover:text-sky-700">
              <button
                className="text-left"
                onClick={() => setSelectedProduct(product)}
              >
                {product.name}
              </button>
            </h3>
            <p className="mt-1.5 text-sm text-slate-500">
              {product.neck} Neck • {product.capacity} • Case:{" "}
              {count(product.caseQty)} pcs
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 rounded-2xl bg-[#F4F9FE] p-4">
            <div>
              <div className="text-xs text-slate-500">
                MOQ ({count(product.moq)} pcs)
              </div>
              <div className="mt-0.5 text-lg font-extrabold tabular-nums">
                {unitPriceLabel(product.tiers[0].price)}
                <span className="text-xs font-normal text-slate-500">/pc</span>
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-sky-700">
                {count(best.min)}+ Bulk Tier
              </div>
              <div className="mt-0.5 text-lg font-extrabold text-sky-700 tabular-nums">
                {unitPriceLabel(best.price)}
                <span className="text-xs font-normal">/pc</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3 px-6 pb-6 sm:px-7 sm:pb-7">
        <button
          disabled={!ready}
          className="primary-button flex-grow px-3"
          onClick={() => addItem(product.id, product.moq)}
        >
          + Add {count(product.moq)} MOQ
        </button>
        <button
          className="secondary-button px-4"
          onClick={() => setSelectedProduct(product)}
        >
          Specs
        </button>
      </div>
    </article>
  );
}
export function PriceEstimator() {
  const [sku, setSku] = useState(products[0].id);
  const [qty, setQty] = useState(25000);
  const { addItem, ready } = useStore();
  const product = products.find((p) => p.id === sku)!;
  const effectiveQty = Math.max(qty, product.moq);
  const price = unitPrice(product, effectiveQty);
  const savings = Math.round((1 - price / product.tiers[0].price) * 100);
  return (
    <div className="space-y-6 rounded-3xl bg-white p-7 shadow-lg shadow-slate-200/60 sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold tracking-wider text-sky-600 uppercase">
            Instant Tier Calculator
          </span>
          <h2 className="mt-1 text-xl font-bold">Bulk Price Estimator</h2>
        </div>
        <span className="rounded-full bg-[#F4F9FE] px-3 py-1 text-xs font-semibold text-sky-700">
          FOB / DDP
        </span>
      </div>
      <div className="space-y-5">
        <div>
          <label htmlFor="estimate-product" className="field-label">
            Packaging Component
          </label>
          <select
            id="estimate-product"
            className="field"
            value={sku}
            onChange={(event) => {
              setSku(event.target.value);
              setQty((previous) =>
                Math.max(
                  previous,
                  products.find((p) => p.id === event.target.value)!.moq,
                ),
              );
            }}
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} — {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <label
              htmlFor="estimate-qty"
              className="text-sm font-semibold text-slate-600"
            >
              Order Volume
            </label>
            <output
              htmlFor="estimate-qty"
              className="font-mono text-base font-bold text-sky-700"
            >
              {count(effectiveQty)} pcs
            </output>
          </div>
          <input
            id="estimate-qty"
            type="range"
            min={product.moq}
            max="150000"
            step="5000"
            value={effectiveQty}
            onChange={(event) => setQty(Number(event.target.value))}
            className="h-2 w-full accent-sky-600"
          />
          <div className="mt-1.5 flex justify-between font-mono text-xs text-slate-400">
            <span>{count(product.moq)}</span>
            <span>50k</span>
            <span>100k</span>
            <span>150k</span>
          </div>
        </div>
        <div
          className="grid grid-cols-2 gap-4 rounded-2xl bg-[#F4F9FE] p-5"
          aria-live="polite"
        >
          <div>
            <div className="text-xs text-slate-500">Tier Unit Price</div>
            <div className="mt-1 text-2xl font-extrabold text-sky-700 tabular-nums sm:text-3xl">
              {unitPriceLabel(price)}
            </div>
            <div className="mt-1 text-xs font-semibold text-sky-700">
              Save {savings}% vs MOQ
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Estimated Subtotal</div>
            <div className="mt-1 text-xl font-extrabold tabular-nums sm:text-2xl xl:text-3xl">
              {money(lineTotal(product, effectiveQty))}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              ≈ {palletsFor(product, effectiveQty)} Euro Pallets
            </div>
          </div>
        </div>
        <button
          disabled={!ready}
          className="primary-button w-full py-3.5"
          onClick={() => addItem(sku, effectiveQty)}
        >
          + Add Calculated Lot to Bulk Order
        </button>
      </div>
    </div>
  );
}
