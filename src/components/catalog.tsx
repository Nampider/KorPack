"use client";
import { useState } from "react";
import Link from "next/link";
import { categories, neckSizes, products } from "@/lib/catalog";
import { ProductCard } from "./products";
export function Catalog({
  initialCategory = "all",
}: {
  initialCategory?: string;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(
    categories.includes(initialCategory) ? initialCategory : "all",
  );
  const [neck, setNeck] = useState("all");
  const [sort, setSort] = useState("featured");
  const query = search.trim().toLowerCase();
  const filtered = products
    .filter(
      (p) =>
        (category === "all" || p.category === category) &&
        (neck === "all" || p.neck === neck) &&
        (!query ||
          [p.id, p.name, p.material, p.neck, p.category, p.capacity]
            .join(" ")
            .toLowerCase()
            .includes(query)),
    )
    .sort((a, b) => {
      if (sort === "price-asc") return a.tiers[0].price - b.tiers[0].price;
      if (sort === "price-desc") return b.tiers[0].price - a.tiers[0].price;
      if (sort === "moq") return a.moq - b.moq;
      return Number(b.featured) - Number(a.featured);
    });
  function reset() {
    setSearch("");
    setCategory("all");
    setNeck("all");
    setSort("featured");
  }
  return (
    <section className="min-h-[80vh] bg-slate-50/50 py-12">
      <div className="page-width">
        <div className="mb-8">
          <div className="mb-3 text-sm text-slate-500">
            <Link href="/" className="hover:text-sky-600">
              Home
            </Link>{" "}
            / Wholesale Catalog
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Bulk Product Catalog
          </h1>
          <p className="mt-3 max-w-3xl text-slate-600">
            Source bottles, caps, and dispensing systems with transparent tier
            pricing, technical specs, and wholesale minimums.
          </p>
        </div>
        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr]">
            <div>
              <label className="field-label" htmlFor="catalog-search">
                Search products
              </label>
              <input
                id="catalog-search"
                className="field"
                type="search"
                placeholder="Search SKU, 24/410, PET…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <div>
              <label htmlFor="category" className="field-label">
                Category
              </label>
              <select
                id="category"
                className="field"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="neck">
                Neck Size
              </label>
              <select
                id="neck"
                className="field"
                value={neck}
                onChange={(event) => setNeck(event.target.value)}
              >
                <option value="all">All Neck Sizes</option>
                {neckSizes.map((size) => (
                  <option key={size}>{size}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="sort">
                Sort By
              </label>
              <select
                id="sort"
                className="field"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              >
                <option value="featured">Featured First</option>
                <option value="price-asc">MOQ Price: Low to High</option>
                <option value="price-desc">MOQ Price: High to Low</option>
                <option value="moq">Lowest MOQ</option>
              </select>
            </div>
          </div>
          <div className="mt-5 flex justify-between gap-3 text-sm">
            <p aria-live="polite" className="text-slate-500">
              Showing{" "}
              <strong className="text-slate-800">{filtered.length}</strong> of{" "}
              {products.length} wholesale SKUs
            </p>
            <button
              onClick={reset}
              className="font-semibold text-sky-700 hover:underline"
            >
              Reset All Filters
            </button>
          </div>
        </div>
        {filtered.length ? (
          <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <h2 className="text-xl font-bold">No products match your search</h2>
            <p className="mt-2 mb-5 text-slate-500">
              Try a different SKU, material, or neck size.
            </p>
            <button className="primary-button" onClick={reset}>
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
