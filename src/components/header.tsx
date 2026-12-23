"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useStore } from "@/state/store";
const links = [
  ["/", "Items"],
  ["/quotes", "Quotes"],
  ["/contact", "Contact"],
];
export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { cart, buyer, setCartOpen, ready, search, setSearch } = useStore();
  return (
    <>
      <a
        href="#main-content"
        className="sr-only fixed top-2 left-2 z-[100] rounded bg-white p-3 focus:not-sr-only"
      >
        Skip to content
      </a>
      <header className="z-40 border-b border-slate-200 bg-white lg:sticky lg:top-0">
        <div className="page-width flex flex-wrap items-center gap-x-8 gap-y-3 py-4">
          <Link
            href="/"
            aria-label="KorPack home"
            className="text-2xl font-extrabold tracking-tight"
          >
            Kor<span className="text-sky-600">Pack</span>
          </Link>
          <form
            role="search"
            className="order-3 w-full lg:order-none lg:w-auto lg:max-w-2xl lg:flex-1"
            onSubmit={(event) => {
              event.preventDefault();
              if (pathname === "/")
                document.getElementById("items")?.scrollIntoView();
              else router.push("/#items");
            }}
          >
            <input
              type="search"
              aria-label="Search items"
              placeholder="Search by name, size or item code"
              className="field py-2.5"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </form>
          <nav
            aria-label="Main navigation"
            className="order-4 -mx-3 flex w-full lg:order-none lg:mx-0 lg:ml-auto lg:w-auto"
          >
            {[
              ...links,
              ["/account", buyer ? "Account" : "Sign in"],
              ...(buyer?.isAdmin ? [["/admin", "Admin"]] : []),
            ].map(([href, label]) => (
              <Link
                href={href}
                key={href}
                aria-current={pathname === href ? "page" : undefined}
                className={`rounded-lg px-3 py-2 text-sm whitespace-nowrap ${pathname === href ? "font-semibold text-sky-700" : "font-medium text-slate-600 hover:text-sky-700"}`}
              >
                {label}
              </Link>
            ))}
          </nav>
          <button
            disabled={!ready}
            onClick={() => setCartOpen(true)}
            className="primary-button ml-auto px-5 lg:ml-0"
          >
            Order ({cart.length})
          </button>
        </div>
      </header>
    </>
  );
}
