"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { products } from "@/lib/catalog";
import { PriceEstimator, ProductCard } from "./products";
export function Home() {
  const router = useRouter();
  const [category, setCategory] = useState("all");
  const shownProducts =
    category === "all"
      ? products.filter((product) => product.featured).slice(0, 6)
      : products.filter((product) => product.category === category).slice(0, 6);
  return (
    <section id="view-home" className="view-section fade-in">
      <div className="bg-[#F4F9FE]">
        <div className="w-full max-w-[1600px] mx-auto px-6 lg:px-12 py-14 sm:py-20">
          <div className="grid lg:grid-cols-12 gap-12 xl:gap-16 items-center">
            <div className="lg:col-span-7 space-y-7">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white text-xs font-semibold text-sky-700 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-sky-600"></span>
                <span>Factory-Direct Wholesale Packaging</span>
              </div>

              <h1 className="text-4xl sm:text-5xl xl:text-[56px] font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                Bulk Bottles &amp; Closures Built for{" "}
                <span className="text-sky-600">Enterprise Scale.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
                Direct wholesale packaging supply for retail chains and beauty
                brands—including{" "}
                <strong className="font-semibold text-slate-900">Daiso</strong>{" "}
                and{" "}
                <strong className="font-semibold text-slate-900">
                  Olive Young
                </strong>{" "}
                suppliers—with transparent volume pricing and fast pallet
                dispatch.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  onClick={() => router.push("/catalog")}
                  className="px-7 py-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm sm:text-base shadow-sm transition-all flex items-center gap-2"
                >
                  <span>Browse Bulk Catalog</span>
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M17 8l4 4m0 0l-4 4m4-4H3"
                    />
                  </svg>
                </button>
                <button
                  onClick={() => router.push("/contact")}
                  className="px-7 py-3.5 rounded-xl bg-white hover:bg-sky-50 text-sky-700 font-semibold text-sm sm:text-base shadow-xs transition-all"
                >
                  Request Quote / Contact
                </button>
                <button
                  onClick={() => router.push("/orders")}
                  className="px-3 py-3.5 text-slate-600 hover:text-sky-700 font-semibold text-sm transition-colors"
                >
                  Quick Reorder PO →
                </button>
              </div>

              <div className="grid grid-cols-3 gap-8 pt-6 max-w-xl">
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">
                    5,000+
                  </div>
                  <div className="text-xs sm:text-sm text-slate-500 mt-1">
                    Low Wholesale MOQ
                  </div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-sky-600 tabular-nums">
                    Up to 42%
                  </div>
                  <div className="text-xs sm:text-sm text-slate-500 mt-1">
                    Volume Savings
                  </div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">
                    48 Hrs
                  </div>
                  <div className="text-xs sm:text-sm text-slate-500 mt-1">
                    Sample Kit Dispatch
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <PriceEstimator />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border-b border-slate-100 py-7">
        <div className="w-full max-w-[1600px] mx-auto px-6 lg:px-12">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 text-center lg:text-left shrink-0">
              Trusted by Global Retail &amp; K-Beauty Supply Chains
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8">
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50">
                <span className="w-2 h-2 rounded-full bg-sky-600"></span>
                <span className="font-extrabold tracking-tight text-slate-800 text-sm">
                  DAISO
                </span>
                <span className="text-[10px] text-slate-400 font-medium">
                  RETAIL
                </span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50">
                <span className="w-2 h-2 rounded-full bg-sky-600"></span>
                <span className="font-extrabold tracking-tight text-slate-800 text-sm">
                  OLIVE YOUNG
                </span>
                <span className="text-[10px] text-slate-400 font-medium">
                  GLOBAL
                </span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50">
                <span className="w-2 h-2 rounded-full bg-sky-600"></span>
                <span className="font-bold tracking-wide text-slate-800 text-sm">
                  AMOREPACIFIC
                </span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50">
                <span className="w-2 h-2 rounded-full bg-sky-600"></span>
                <span className="font-bold tracking-tight text-slate-800 text-sm">
                  COSMAX OEM
                </span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50">
                <span className="w-2 h-2 rounded-full bg-sky-600"></span>
                <span className="font-bold tracking-tight text-slate-800 text-sm">
                  INNISFREE LABS
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#F4F9FE] py-14 sm:py-16">
        <div className="w-full max-w-[1600px] mx-auto px-6 lg:px-12">
          <div className="max-w-3xl mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
              Why Enterprise Buyers Choose KorPack
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5">
              Streamlined Bulk Procurement for Retail &amp; Cosmetic Packaging
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2.5 leading-relaxed">
              Whether sourcing 50,000 PET spray bottles for nationwide retail
              shelves or matching 24/410 lotion pumps for a skincare launch,
              KorPack gives corporate buyers instant pricing visibility and
              direct factory ordering.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-2xl p-6 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-[#EAF3FC] text-sky-700 font-bold text-sm flex items-center justify-center mb-4">
                01
              </div>
              <h3 className="font-bold text-slate-900 text-base">
                Select Bottles &amp; Closures
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Filter by resin (PET, HDPE, PP, Airless), capacity, and neck
                finish (20/410, 24/410, 28/410) for guaranteed compatibility.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-[#EAF3FC] text-sky-700 font-bold text-sm flex items-center justify-center mb-4">
                02
              </div>
              <h3 className="font-bold text-slate-900 text-base">
                Transparent Tiered Pricing
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                View real-time wholesale breaks from 5,000 units up to full
                container quantities with zero hidden broker markups.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-[#EAF3FC] text-sky-700 font-bold text-sm flex items-center justify-center mb-4">
                03
              </div>
              <h3 className="font-bold text-slate-900 text-base">
                Sample Kit or Bulk PO
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Order physical QA sample packs in 48 hours for line testing, or
                submit a consolidated Purchase Order directly online.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-[#EAF3FC] text-sky-700 font-bold text-sm flex items-center justify-center mb-4">
                04
              </div>
              <h3 className="font-bold text-slate-900 text-base">
                One-Click Repeat Orders
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Enterprise accounts like Daiso &amp; Olive Young buyers can
                duplicate prior seasonal POs in seconds via Order Again.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="py-16 sm:py-20 bg-white">
        <div className="w-full max-w-[1600px] mx-auto px-6 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
                High-Demand B2B SKUs
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Featured &amp; Top Wholesale Products
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5">
                Ready-to-ship stock molds with immediate pallet availability and
                custom color runs.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setCategory("all")}
                id="homeTab-all"
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${category === "all" ? "bg-sky-600 text-white" : "bg-[#F4F9FE] text-sky-700 hover:bg-[#EAF3FC]"}`}
              >
                Top Sellers
              </button>
              <button
                onClick={() => setCategory("Bottles")}
                id="homeTab-Bottles"
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${category === "Bottles" ? "bg-sky-600 text-white" : "bg-[#F4F9FE] text-sky-700 hover:bg-[#EAF3FC]"}`}
              >
                Bottles
              </button>
              <button
                onClick={() => setCategory("Caps & Closures")}
                id="homeTab-Caps & Closures"
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${category === "Caps & Closures" ? "bg-sky-600 text-white" : "bg-[#F4F9FE] text-sky-700 hover:bg-[#EAF3FC]"}`}
              >
                Caps
              </button>
              <button
                onClick={() => setCategory("Pumps & Sprayers")}
                id="homeTab-Pumps & Sprayers"
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${category === "Pumps & Sprayers" ? "bg-sky-600 text-white" : "bg-[#F4F9FE] text-sky-700 hover:bg-[#EAF3FC]"}`}
              >
                Pumps
              </button>
            </div>
          </div>

          <div
            id="homeFeaturedGrid"
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {shownProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="mt-14 rounded-3xl bg-sky-600 p-8 sm:p-10 text-white flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center lg:text-left">
              <h3 className="text-xl sm:text-2xl font-bold">
                Need Custom Bottle Molds, Pantone Matching, or Silk-Screen
                Printing?
              </h3>
              <p className="text-sky-100 text-sm sm:text-base max-w-3xl">
                Explore our full wholesale catalog or connect directly with a
                KorPack packaging engineer for custom tooling and OEM contract
                pricing.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3.5 shrink-0">
              <button
                onClick={() => router.push("/catalog")}
                className="px-6 py-3.5 rounded-xl bg-white text-sky-700 hover:bg-sky-50 font-bold text-sm transition-all"
              >
                View All Wholesale SKUs
              </button>
              <button
                onClick={() => router.push("/contact")}
                className="px-6 py-3.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-semibold text-sm transition-all"
              >
                Contact Sales Team
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
