"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useStore } from "@/state/store";
const links = [
  ["/", "Home"],
  ["/catalog", "Bulk Catalog"],
  ["/orders", "Order Again"],
  ["/contact", "Contact & Custom Quote"],
];
export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { cart, orders, user, setCartOpen, ready } = useStore();
  return (
    <>
      <a
        href="#main-content"
        className="sr-only fixed top-2 left-2 z-[100] rounded bg-white p-3 focus:not-sr-only"
      >
        Skip to content
      </a>
      <div className="bg-[#F4F9FE] text-xs text-slate-600">
        <div className="page-width flex flex-wrap items-center justify-between gap-2 py-2.5">
          <div className="flex items-center gap-4">
            <span className="font-medium text-sky-800">
              Direct Factory Bulk Supply: Seoul • Los Angeles • Busan Port
            </span>
            <span className="hidden xl:inline text-slate-500">
              ISO 9001 &amp; FDA Food/Cosmetic Grade Certified
            </span>
          </div>
          <div className="flex gap-5">
            <Link href="/contact" className="font-medium hover:text-sky-700">
              Request Free Sample Kit
            </Link>
            <span>
              {user ? `${user.company} • Demo buyer` : "B2B Wholesale Portal"}
            </span>
          </div>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur-md">
        <div className="page-width">
          <div className="flex min-h-20 items-center justify-between gap-2 py-3 sm:gap-4">
            <Link
              href="/"
              aria-label="KorPack home"
              className="flex shrink-0 items-center gap-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600 text-white shadow-sm">
                <svg
                  className="h-6 w-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M9 3h6v3H9V3zM7 9a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9zM10 13h4" />
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-extrabold tracking-tight">
                    Kor<span className="text-sky-600">Pack</span>
                  </span>
                  <span className="hidden rounded-full bg-[#EAF3FC] px-2 py-0.5 text-[10px] font-bold text-sky-700 sm:inline">
                    B2B
                  </span>
                </div>
                <p className="mt-0.5 hidden text-[11px] leading-none text-slate-500 sm:block">
                  Bulk Bottles, Caps &amp; Closures
                </p>
              </div>
            </Link>
            <nav
              aria-label="Main navigation"
              className="hidden items-center gap-1 lg:flex"
            >
              {links.map(([href, label]) => (
                <Link
                  href={href}
                  key={href}
                  aria-current={pathname === href ? "page" : undefined}
                  className={`rounded-xl px-3 py-2 text-sm whitespace-nowrap ${pathname === href ? "bg-[#F4F9FE] font-semibold text-sky-700" : "font-medium text-slate-600 hover:bg-sky-50"}`}
                >
                  {label}
                  {href === "/orders" && (
                    <span className="ml-2 rounded-full bg-[#EAF3FC] px-2 py-0.5 text-xs text-sky-700">
                      {orders.length}
                    </span>
                  )}
                </Link>
              ))}
            </nav>
            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                href="/catalog"
                className="hidden rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-500 2xl:block"
              >
                Search SKU, 24/410, PET…
              </Link>
              <Link
                href="/account"
                className="secondary-button hidden px-3 sm:inline-flex"
              >
                {user ? "My Account" : "Sign In"}
              </Link>
              <button
                disabled={!ready}
                onClick={() => setCartOpen(true)}
                aria-label={`Open bulk order, ${cart.length} lots`}
                className="primary-button gap-2 px-3 py-2.5 sm:px-5"
              >
                <span className="hidden sm:inline">Bulk Order</span>
                <svg
                  className="h-4 w-4 sm:hidden"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M3 3h2l3 12h10l3-9H6M9 20h.01M18 20h.01" />
                </svg>
                <span className="rounded-lg bg-white px-2 py-0.5 text-xs font-bold text-sky-700">
                  {cart.length}
                </span>
              </button>
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-expanded={mobileOpen}
                aria-controls="mobile-nav"
                aria-label="Menu"
                className="rounded-xl border border-slate-200 p-2.5 text-slate-600 lg:hidden"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
          {mobileOpen && (
            <nav
              id="mobile-nav"
              aria-label="Mobile navigation"
              className="space-y-1 border-t border-slate-100 py-3 lg:hidden"
            >
              {[...links, ["/account", "Corporate Account"]].map(
                ([href, label]) => (
                  <Link
                    href={href}
                    key={href}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-xl px-3 py-2.5 text-sm font-medium text-sky-700 hover:bg-sky-50"
                    aria-current={pathname === href ? "page" : undefined}
                  >
                    {label}
                  </Link>
                ),
              )}
            </nav>
          )}
        </div>
      </header>
      <div className="border-b border-sky-100 bg-sky-50 px-6 py-2 text-center text-xs text-sky-800">
        Frontend preview • Sample products, prices, and company claims • Orders
        and inquiries are demo-only
      </div>
    </>
  );
}
