"use client";
import { useState } from "react";
import Image from "next/image";
import {
  count,
  isValidQuantity,
  lineTotal,
  money,
  neckLabel,
  unitPrice,
  unitPriceLabel,
  type Product,
} from "@/lib/catalog";
import { useStore } from "@/state/store";

export function ProductImage({
  product,
  size,
}: {
  product: Product;
  size: number;
}) {
  return (
    <Image
      src={`/products/${product.svgType}.svg`}
      alt=""
      width={size}
      height={size}
      className="mx-auto"
    />
  );
}

export function PriceDemo() {
  const { products, addItem, ready } = useStore();
  const [sku, setSku] = useState(products[0]?.id);
  const [wantedQty, setWantedQty] = useState(25000);
  const product = products.find((p) => p.id === sku);
  if (!product) return null;
  const qty = Math.max(wantedQty, product.moq);
  return (
    <section className="bg-[#F4F9FE] py-8 lg:py-10">
      <div className="page-width">
        <h1 className="page-title lg:text-4xl">
          Wholesale bottles, caps and pumps
        </h1>
        <div className="mt-6 grid items-center gap-x-10 gap-y-6 md:grid-cols-2 xl:grid-cols-[96px_minmax(0,1fr)_minmax(0,1.3fr)_230px_auto]">
          <div className="hidden xl:block">
            <ProductImage product={product} size={96} />
          </div>
          <div>
            <label htmlFor="demo-item" className="field-label">
              Item
            </label>
            <select
              id="demo-item"
              className="field"
              value={sku}
              onChange={(event) => setSku(event.target.value)}
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.shortName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="flex justify-between gap-3">
              <label htmlFor="demo-qty" className="field-label">
                Quantity
              </label>
              <output
                htmlFor="demo-qty"
                className="font-semibold text-sky-700 tabular-nums"
              >
                {count(qty)}
              </output>
            </div>
            <div className="flex h-[50px] items-center">
              <input
                id="demo-qty"
                type="range"
                min={product.moq}
                max={150000}
                step={5000}
                value={qty}
                onChange={(event) => setWantedQty(Number(event.target.value))}
                className="w-full accent-sky-600"
              />
            </div>
          </div>
          <p aria-live="polite" className="tabular-nums">
            <span className="block text-4xl font-extrabold tracking-tight text-sky-700">
              {money(lineTotal(product, qty))}
            </span>
            <span className="text-slate-600">
              {unitPriceLabel(unitPrice(product, qty))} each
            </span>
          </p>
          <button
            disabled={!ready}
            className="primary-button px-7 py-3.5 text-base"
            onClick={() => addItem(product.id, qty)}
          >
            Add to order
          </button>
        </div>
        <p className="mt-4 text-sm text-slate-600">
          Prices are estimates. We confirm the final cost in your quote.
        </p>
      </div>
    </section>
  );
}

export function ItemList() {
  const [category, setCategory] = useState("all");
  const { products, search, setSearch } = useStore();
  const categories = [...new Set(products.map((p) => p.category))];
  const filters = [
    ["all", "All"],
    ...categories.map((category) => [
      category,
      category.split(" & ")[0].replace("Cosmetic ", ""),
    ]),
  ];
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = products.filter((p) => {
    const text = [
      p.id,
      p.name,
      p.shortName,
      p.material,
      p.neck,
      p.category,
      p.capacity,
    ]
      .join(" ")
      .toLowerCase();
    return words.every((word) => text.includes(word));
  });
  const shown = categories
    .filter((c) => category === "all" || c === category)
    .flatMap((c) => matches.filter((p) => p.category === c));
  return (
    <section id="items" className="scroll-mt-20 py-8 lg:py-10">
      <div className="page-width gap-12 lg:grid lg:grid-cols-[180px_minmax(0,1fr)]">
        <div
          role="group"
          aria-label="Item type"
          className="-mx-1 mb-6 flex flex-wrap gap-1 self-start lg:sticky lg:top-28 lg:mb-0 lg:flex-col"
        >
          {filters.map(([value, label]) => (
            <button
              key={value}
              aria-pressed={category === value}
              onClick={() => setCategory(value)}
              className={`flex justify-between gap-2 rounded-lg px-3 py-2.5 text-sm lg:text-base ${category === value ? "bg-sky-100 font-semibold text-sky-800" : "font-medium text-slate-600 hover:bg-sky-50"}`}
            >
              {label}
              <span className="hidden font-normal tabular-nums lg:inline">
                {value === "all"
                  ? matches.length
                  : matches.filter((p) => p.category === value).length}
              </span>
            </button>
          ))}
        </div>
        <div>
          <h2 className="sr-only">Items</h2>
          <p role="status" className="sr-only">
            {shown.length} items shown
          </p>
          {shown.length ? (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 min-[90rem]:grid-cols-5">
              {shown.map((product) => (
                <ItemTile key={product.id} product={product} />
              ))}
            </ul>
          ) : (
            <div className="py-10">
              <p className="text-lg font-semibold">No items found</p>
              <p className="mt-1 text-slate-600">
                Try a shorter word, or a neck size like 24/410.
              </p>
              <button
                className="secondary-button mt-5 text-sky-700"
                onClick={() => {
                  setSearch("");
                  setCategory("all");
                }}
              >
                Show all items
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function ItemTile({ product }: { product: Product }) {
  const [qty, setQty] = useState(String(product.moq));
  const { addItem, setSelectedProduct, ready } = useStore();
  const amount = Number(qty);
  const valid = isValidQuantity(product, amount);
  const best = product.tiers[product.tiers.length - 1];
  return (
    <li className="flex flex-col">
      <button
        aria-label={`See details for ${product.shortName}`}
        className="rounded-xl bg-[#F4F9FE] py-6 transition-colors hover:bg-sky-100"
        onClick={() => setSelectedProduct(product)}
      >
        <ProductImage product={product} size={136} />
      </button>
      <h3 className="mt-4 leading-snug font-semibold">{product.shortName}</h3>
      <p className="mt-0.5 text-sm text-slate-600">{neckLabel(product)}</p>
      <p className="mt-3 text-slate-600 tabular-nums">
        <span className="text-xl font-bold text-slate-900">
          {unitPriceLabel(unitPrice(product, valid ? amount : product.moq))}
        </span>{" "}
        each
      </p>
      <p className="mb-4 text-sm text-slate-600 tabular-nums">
        {unitPriceLabel(best.price)} at {count(best.min)}+
      </p>
      <form
        className="mt-auto"
        onSubmit={(event) => {
          event.preventDefault();
          if (valid) addItem(product.id, amount);
        }}
      >
        <label
          htmlFor={`qty-${product.id}`}
          className="mb-1.5 block text-sm text-slate-600"
        >
          Quantity (min. {count(product.moq)})
        </label>
        <div className="flex gap-2">
          <input
            id={`qty-${product.id}`}
            type="number"
            inputMode="numeric"
            className="field min-w-0 flex-1 px-3 py-2.5 tabular-nums"
            min={product.moq}
            max={10000000}
            step={1}
            required
            value={qty}
            onChange={(event) => setQty(event.target.value)}
          />
          <button
            disabled={!ready}
            aria-label={`Add ${product.shortName} to order`}
            className="primary-button px-4 py-2.5"
            type="submit"
          >
            Add
          </button>
        </div>
      </form>
    </li>
  );
}
